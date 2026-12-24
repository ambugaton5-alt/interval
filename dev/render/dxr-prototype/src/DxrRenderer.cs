using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Imaging;
using System.IO;
using System.Runtime.InteropServices;

namespace IntervalDXR
{
    [StructLayout(LayoutKind.Sequential)]
    public unsafe struct FrameConstants
    {
        // Row 0..6 (112 bytes)
        public uint Width, Height, FrameIdx, AccumCount;
        public float BoardW, BoardH, TiltY, Night;
        public float CamCenterX, CamCenterY, CamZoom, Aperture;
        public float StudyX, StudyY, StudySizeX, StudySizeY;
        public uint StudyOn, PieceCount, Flags;
        public float Time;
        public uint CausticW, CausticH, PassIdx, PrintW;
        public uint PrintH;
        public float Fps, GpuMs;
        public uint Preset;

        // Row 7..15 (144 bytes -> 256 bytes total)
        public float StudyAimX, StudyAimY;
        public uint FretCount, AnalyticalNeck;
        public float NeckLeft, NeckRight, NeckTop, NeckBot;
        public float StrY0, StrY1, StrY2, StrY3;
        public float StrY4, StrY5, StrY6, StrY7;
        public float StrGlow0, StrGlow1, StrGlow2, StrGlow3;
        public float StrGlow4, StrGlow5, StrGlow6, StrGlow7;
        public float CardLamp0, CardLamp1, CardLamp2, CardLamp3;
        public float CardLamp4, CardLamp5, CardLamp6, CardLamp7;
        public float M3Y, JamStripBotY, ActiveCardIdx, LeftHanded;

        // Rows 16..63 (768 bytes -> 1024 bytes exact = 4 x 256B D3D12 CBV alignment!)
        public fixed float StringWave[32];      // Rows 16..23: 8 x float4 (stopX, amp, phase, bendY)
        public fixed float FretX[24];           // Rows 24..29: 6 x float4 (24 fret X positions)
        public fixed float StringLightCol[32];  // Rows 30..37: 8 x float4 (r, g, b, emitX)
        public fixed float StringOptical[32];   // Rows 38..45: 8 x float4 (spread, kick, shimmer, surge)
        public fixed float StringNibExtra[32];  // Rows 46..53: 8 x float4 (front, load, a2, grainSeed)
        public uint BloomW, BloomH, LightRigMode, StringCount; // Row 54: gMeta0
        public uint ExternalMode, CardCount, StringStyleMask, ShortStrInfo; // Row 55: gMeta1
        public fixed float CardRects[32];       // Rows 56..63: 8 x float4 (x0, y0, x1, y1)
    }

    public unsafe class DxrRenderer : IDisposable
    {
        private const int MaxPieces = 256;
        private const int BackBufferCount = 2;
        private const uint CbSlotSize = 1024u;

        private IntPtr _device, _queue, _alloc, _cmdList, _fence, _event;
        private IntPtr _rootSig, _heap, _queryHeap, _queryReadback;
        private IntPtr _psoClearCaustics, _psoCausticsPhoton, _psoResolveCaustics;
        private IntPtr _psoPathTrace, _psoReSTIRSpatial, _psoTemporalAccum, _psoDenoise;
        private IntPtr _psoBloomDown, _psoBloomBlurH, _psoBloomBlurV, _psoPostFilm;

        private IntPtr _swapChain;
        private IntPtr[] _backBuffers = new IntPtr[BackBufferCount];

        // BLASes for 4 shapes + TLAS
        private IntPtr[] _vb = new IntPtr[4], _ib = new IntPtr[4], _blas = new IntPtr[4], _blasScratch = new IntPtr[4];
        private ulong[] _blasVA = new ulong[4];
        private IntPtr _tlas, _tlasScratch, _instBuf, _piecesBuf, _cbBuf;

        // Static / Scene textures
        private IntPtr _probeTex, _glyphTex, _fibreTex, _lensTex, _printTex, _printUpload, _lumTex, _lumUpload;
        private D3D12Native.D3D12_PLACED_SUBRESOURCE_FOOTPRINT _printFootprint;
        private int _printTexW, _printTexH;

        // Caustic buffers (high-precision 2048x640 spectral caustic field)
        private const uint CausticW = 2048, CausticH = 640;
        private IntPtr _causticsAtomic, _causticsOut;

        // Frame render targets (resized with viewport)
        private uint _width, _height, _bloomW, _bloomH;
        private IntPtr _lightingA, _lightingB, _albedoA, _gbufA, _reservoirA, _reservoirB, _momentsA, _bloomTex, _finalOut;
        private IntPtr _bloomPing, _bloomPong;
        private IntPtr _lightingPrev, _gbufPrev, _reservoirPrev, _momentsPrev;
        private IntPtr _readbackBuf;
        private D3D12Native.D3D12_PLACED_SUBRESOURCE_FOOTPRINT _finalFootprint;

        private ulong _fenceVal = 0;
        private uint _descInc;
        private ulong _cpuDescBase, _gpuDescBase;
        private ulong _timestampFreq;

        public uint Width { get { return _width; } }
        public uint Height { get { return _height; } }
        public int RaytracingTier { get; private set; }
        public double CompileMs { get; private set; }
        public double LastGpuMs { get; private set; }

        private uint _frameIdx = 0;
        private uint _accumCount = 0;
        private ulong _lastSceneHash = 0;
        private PieceGPU[] _cpuPieces = new PieceGPU[MaxPieces];

        public void Init(IntPtr hwnd, uint width, uint height, FretboardScene scene,
            float[] hdrProbe, int probeW, int probeH, float[] glyphAtlas, int atlasSize,
            byte[] fibreRgba, int fibreW, int fibreH, byte[] lensRgba, int lensW, int lensH)
        {
            if (sizeof(FrameConstants) != CbSlotSize)
                throw new InvalidOperationException("FrameConstants size mismatch: expected " + CbSlotSize + ", got " + sizeof(FrameConstants));
            Guid diid = D3D12Native.IID_ID3D12Device5;
            D3D12Native.Check(D3D12Native.D3D12CreateDevice(IntPtr.Zero, D3D12Native.D3D_FEATURE_LEVEL_12_1, ref diid, out _device), "D3D12CreateDevice");
            D3D12Native.D3D12_FEATURE_DATA_D3D12_OPTIONS5 opts5 = D3D12Native.CheckOptions5(_device);
            RaytracingTier = opts5.RaytracingTier;
            if (RaytracingTier < 11)
                throw new NotSupportedException("DXR Tier 1.1 required, got tier " + RaytracingTier);

            _queue = D3D12Native.CreateCommandQueue(_device, D3D12Native.D3D12_COMMAND_LIST_TYPE_DIRECT);
            _timestampFreq = D3D12Native.GetTimestampFrequency(_queue);
            _alloc = D3D12Native.CreateCommandAllocator(_device, D3D12Native.D3D12_COMMAND_LIST_TYPE_DIRECT);
            _cmdList = D3D12Native.CreateCommandList(_device, D3D12Native.D3D12_COMMAND_LIST_TYPE_DIRECT, _alloc);
            _fence = D3D12Native.CreateFence(_device, 0);
            _event = D3D12Native.CreateEventW(IntPtr.Zero, 0, 0, IntPtr.Zero);

            _heap = D3D12Native.CreateDescriptorHeap(_device, D3D12Native.D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV, 32, true);
            _descInc = D3D12Native.GetDescriptorIncSize(_device, D3D12Native.D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV);
            _cpuDescBase = D3D12Native.GetCPUDescriptorHandleForHeapStart(_heap);
            _gpuDescBase = D3D12Native.GetGPUDescriptorHandleForHeapStart(_heap);

            _queryHeap = D3D12Native.CreateQueryHeap(_device, D3D12Native.D3D12_QUERY_HEAP_TYPE_TIMESTAMP, 4);
            _queryReadback = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_READBACK, D3D12Native.D3D12_RESOURCE_DESC.Buffer(32, 0), D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST);

            if (hwnd != IntPtr.Zero)
            {
                _swapChain = D3D12Native.CreateSwapChain(_queue, hwnd, width, height, BackBufferCount);
                for (uint i = 0; i < BackBufferCount; i++)
                    _backBuffers[i] = D3D12Native.SwapChainGetBuffer(_swapChain, i);
            }

            CreateRootSignatureAndPSOs();
            CreateSceneBuffersAndBLASes();
            UploadStaticAssets(hdrProbe, probeW, probeH, glyphAtlas, atlasSize, fibreRgba, fibreW, fibreH, lensRgba, lensW, lensH);
            EnsurePrintTexture(scene);
            ResizeRenderTargets(width, height);

            // Execute initial setup command list
            D3D12Native.Close(_cmdList);
            D3D12Native.ExecuteCommandList(_queue, _cmdList);
            WaitForGPU();
        }

        private void CreateRootSignatureAndPSOs()
        {
            D3D12Native.D3D12_DESCRIPTOR_RANGE* ranges = stackalloc D3D12Native.D3D12_DESCRIPTOR_RANGE[2];
            // SRVs t0..t14 (15 descriptors: t10=gLuminousMask, t11=gBloomPingSRV, t12=gBloomPongSRV, t13=gFibreTex, t14=gLensTex)
            ranges[0] = new D3D12Native.D3D12_DESCRIPTOR_RANGE { RangeType = D3D12Native.D3D12_DESCRIPTOR_RANGE_TYPE_SRV, NumDescriptors = 15, BaseShaderRegister = 0 };
            // UAVs u0..u12 (13 descriptors, located at heap slots 15..27)
            ranges[1] = new D3D12Native.D3D12_DESCRIPTOR_RANGE { RangeType = D3D12Native.D3D12_DESCRIPTOR_RANGE_TYPE_UAV, NumDescriptors = 13, BaseShaderRegister = 0 };

            D3D12Native.D3D12_ROOT_PARAMETER* rootParams = stackalloc D3D12Native.D3D12_ROOT_PARAMETER[3];
            rootParams[0] = new D3D12Native.D3D12_ROOT_PARAMETER { ParameterType = D3D12Native.D3D12_ROOT_PARAMETER_TYPE_CBV, ShaderRegister = 0, ShaderVisibility = 0 };
            rootParams[1] = new D3D12Native.D3D12_ROOT_PARAMETER { ParameterType = D3D12Native.D3D12_ROOT_PARAMETER_TYPE_DESCRIPTOR_TABLE, NumDescriptorRanges = 1, pDescriptorRanges = (IntPtr)(&ranges[0]), ShaderVisibility = 0 };
            rootParams[2] = new D3D12Native.D3D12_ROOT_PARAMETER { ParameterType = D3D12Native.D3D12_ROOT_PARAMETER_TYPE_DESCRIPTOR_TABLE, NumDescriptorRanges = 1, pDescriptorRanges = (IntPtr)(&ranges[1]), ShaderVisibility = 0 };

            D3D12Native.D3D12_STATIC_SAMPLER_DESC* samplers = stackalloc D3D12Native.D3D12_STATIC_SAMPLER_DESC[3];
            samplers[0] = new D3D12Native.D3D12_STATIC_SAMPLER_DESC { Filter = 0x15, AddressU = 3, AddressV = 3, AddressW = 3, MaxAnisotropy = 1, ComparisonFunc = 1, MaxLOD = 1000f, ShaderRegister = 0 };
            samplers[1] = new D3D12Native.D3D12_STATIC_SAMPLER_DESC { Filter = 0x15, AddressU = 1, AddressV = 3, AddressW = 3, MaxAnisotropy = 1, ComparisonFunc = 1, MaxLOD = 1000f, ShaderRegister = 1 };
            samplers[2] = new D3D12Native.D3D12_STATIC_SAMPLER_DESC { Filter = 0x15, AddressU = 1, AddressV = 1, AddressW = 1, MaxAnisotropy = 1, ComparisonFunc = 1, MaxLOD = 1000f, ShaderRegister = 2 };

            D3D12Native.D3D12_ROOT_SIGNATURE_DESC rsDesc = new D3D12Native.D3D12_ROOT_SIGNATURE_DESC
            {
                NumParameters = 3, pParameters = (IntPtr)rootParams,
                NumStaticSamplers = 3, pStaticSamplers = (IntPtr)samplers
            };
            IntPtr rsBlob, errBlob;
            D3D12Native.Check(D3D12Native.D3D12SerializeRootSignature(ref rsDesc, D3D12Native.D3D_ROOT_SIGNATURE_VERSION_1, out rsBlob, out errBlob), "SerializeRootSignature");
            D3D12Native.Release(ref errBlob);
            _rootSig = D3D12Native.CreateRootSignature(_device, D3D12Native.GetBlobPointer(rsBlob), D3D12Native.GetBlobSize(rsBlob));
            D3D12Native.Release(ref rsBlob);

            string hlslPath = GeometryAndAssets.FindAssetPath(Path.Combine("shaders", "FretboardDXR.hlsl"));
            if (hlslPath == null) hlslPath = GeometryAndAssets.FindAssetPath(Path.Combine("dev", "render", "dxr-prototype", "shaders", "FretboardDXR.hlsl"));
            string src = File.ReadAllText(hlslPath);

            Stopwatch sw = Stopwatch.StartNew();
            _psoPathTrace = CompilePSO(src, "CSPathTraceReSTIR");
            _psoBloomDown = CompilePSO(src, "CSBloomDownsample");
            _psoBloomBlurH = CompilePSO(src, "CSBloomBlurH");
            _psoBloomBlurV = CompilePSO(src, "CSBloomBlurV");
            _psoPostFilm = CompilePSO(src, "CSPostOpticalFilm");
            CompileMs = sw.Elapsed.TotalMilliseconds;
        }

        private IntPtr CompilePSO(string src, string entry)
        {
            byte[] dxil = D3D12Native.CompileHLSL(src, entry, "cs_6_6");
            fixed (byte* p = dxil)
            {
                return D3D12Native.CreateComputePSO(_device, _rootSig, (IntPtr)p, (UIntPtr)(ulong)dxil.Length);
            }
        }

        private void CreateSceneBuffersAndBLASes()
        {
            for (int shape = 0; shape < 4; shape++)
            {
                MeshData mesh = GeometryAndAssets.BuildPorcelainMesh(shape, 48, 24);
                ulong vbBytes = (ulong)(mesh.Vertices.Length * 4);
                ulong ibBytes = (ulong)(mesh.Indices.Length * 4);

                _vb[shape] = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer(vbBytes, 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
                Marshal.Copy(mesh.Vertices, 0, D3D12Native.Map(_vb[shape]), mesh.Vertices.Length);
                D3D12Native.Unmap(_vb[shape]);

                _ib[shape] = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer(ibBytes, 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
                IntPtr pIb = D3D12Native.Map(_ib[shape]);
                fixed (uint* srcIdx = mesh.Indices)
                {
                    for (int k = 0; k < mesh.Indices.Length; k++) ((uint*)pIb)[k] = srcIdx[k];
                }
                D3D12Native.Unmap(_ib[shape]);

                D3D12Native.D3D12_RAYTRACING_GEOMETRY_DESC geom = new D3D12Native.D3D12_RAYTRACING_GEOMETRY_DESC
                {
                    Type = D3D12Native.D3D12_RAYTRACING_GEOMETRY_TYPE_TRIANGLES,
                    Flags = D3D12Native.D3D12_RAYTRACING_GEOMETRY_FLAG_OPAQUE,
                    IndexFormat = D3D12Native.DXGI_FORMAT_R32_UINT,
                    VertexFormat = D3D12Native.DXGI_FORMAT_R32G32B32_FLOAT,
                    IndexCount = (uint)mesh.Indices.Length,
                    VertexCount = (uint)(mesh.Vertices.Length / 6),
                    IndexBuffer = D3D12Native.GetGPUVirtualAddress(_ib[shape]),
                    VertexBufferAddress = D3D12Native.GetGPUVirtualAddress(_vb[shape]),
                    VertexBufferStride = 24
                };
                D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS inputs = new D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS
                {
                    Type = D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_TYPE_BOTTOM_LEVEL,
                    Flags = D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_BUILD_FLAG_PREFER_FAST_TRACE,
                    NumDescs = 1,
                    DescsLayout = D3D12Native.D3D12_ELEMENTS_LAYOUT_ARRAY,
                    DataPtr = (ulong)(&geom)
                };
                D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_PREBUILD_INFO pre = D3D12Native.GetRTPrebuildInfo(_device, ref inputs);
                _blas[shape] = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, D3D12Native.D3D12_RESOURCE_DESC.Buffer(pre.ResultDataMaxSizeInBytes, D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS), D3D12Native.D3D12_RESOURCE_STATE_RAYTRACING_ACCELERATION_STRUCTURE);
                _blasScratch[shape] = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, D3D12Native.D3D12_RESOURCE_DESC.Buffer(pre.ScratchDataSizeInBytes, D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS), D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
                _blasVA[shape] = D3D12Native.GetGPUVirtualAddress(_blas[shape]);

                D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_DESC build = new D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_DESC
                {
                    DestAccelerationStructureData = _blasVA[shape],
                    Inputs = inputs,
                    ScratchAccelerationStructureData = D3D12Native.GetGPUVirtualAddress(_blasScratch[shape])
                };
                D3D12Native.BuildRTAS(_cmdList, ref build);
                D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.UAV(_blas[shape]));
            }

            // Preallocate TLAS for MaxPieces instances
            _instBuf = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer((ulong)(MaxPieces * 64), 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
            D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS tlasIn = new D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS
            {
                Type = D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_TYPE_TOP_LEVEL,
                Flags = D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_BUILD_FLAG_PREFER_FAST_BUILD,
                NumDescs = MaxPieces,
                DescsLayout = D3D12Native.D3D12_ELEMENTS_LAYOUT_ARRAY,
                DataPtr = D3D12Native.GetGPUVirtualAddress(_instBuf)
            };
            D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_PREBUILD_INFO tlasPre = D3D12Native.GetRTPrebuildInfo(_device, ref tlasIn);
            _tlas = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, D3D12Native.D3D12_RESOURCE_DESC.Buffer(Math.Max(65536ul, tlasPre.ResultDataMaxSizeInBytes), D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS), D3D12Native.D3D12_RESOURCE_STATE_RAYTRACING_ACCELERATION_STRUCTURE);
            _tlasScratch = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, D3D12Native.D3D12_RESOURCE_DESC.Buffer(Math.Max(65536ul, tlasPre.ScratchDataSizeInBytes), D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS), D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);

            _piecesBuf = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer((ulong)(MaxPieces * sizeof(PieceGPU)), 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
            _cbBuf = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer(3072, 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);

            // Caustics buffers
            ulong atomicBytes = (ulong)(CausticW * CausticH * 3u * 4u);
            _causticsAtomic = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, D3D12Native.D3D12_RESOURCE_DESC.Buffer(atomicBytes, D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS), D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _causticsOut = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, D3D12Native.D3D12_RESOURCE_DESC.Tex2D(D3D12Native.DXGI_FORMAT_R16G16B16A16_FLOAT, CausticW, CausticH, D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS, 1), D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE);

            // Bind t0, t1, t5, and u0, u1 (at slots 15, 16)
            WriteRTASSRV(0, D3D12Native.GetGPUVirtualAddress(_tlas));
            WriteBufferSRV(1, _piecesBuf, MaxPieces, (uint)sizeof(PieceGPU));
            WriteTex2DSRV(5, _causticsOut, D3D12Native.DXGI_FORMAT_R16G16B16A16_FLOAT);
            WriteBufferUAV(15, _causticsAtomic, CausticW * CausticH * 3u, 4);
            WriteTex2DUAV(16, _causticsOut, D3D12Native.DXGI_FORMAT_R16G16B16A16_FLOAT);
        }

        private List<IntPtr> _tempUploads = new List<IntPtr>();

        private void UploadStaticAssets(float[] hdrProbe, int probeW, int probeH, float[] glyphAtlas, int atlasSize,
            byte[] fibreRgba, int fibreW, int fibreH, byte[] lensRgba, int lensW, int lensH)
        {
            _probeTex = UploadTexture2DFloat(D3D12Native.DXGI_FORMAT_R32G32B32A32_FLOAT, (uint)probeW, (uint)probeH, hdrProbe, 4);
            WriteTex2DSRV(2, _probeTex, D3D12Native.DXGI_FORMAT_R32G32B32A32_FLOAT);

            _glyphTex = UploadTexture2DFloat(D3D12Native.DXGI_FORMAT_R32_FLOAT, (uint)atlasSize, (uint)atlasSize, glyphAtlas, 1);
            WriteTex2DSRV(3, _glyphTex, D3D12Native.DXGI_FORMAT_R32_FLOAT);

            _fibreTex = UploadTexture2DRGBA8((uint)fibreW, (uint)fibreH, fibreRgba);
            WriteTex2DSRV(13, _fibreTex, D3D12Native.DXGI_FORMAT_R8G8B8A8_UNORM);

            _lensTex = UploadTexture2DRGBA8((uint)lensW, (uint)lensH, lensRgba);
            WriteTex2DSRV(14, _lensTex, D3D12Native.DXGI_FORMAT_R8G8B8A8_UNORM);
        }

        private IntPtr UploadTexture2DRGBA8(uint w, uint h, byte[] rgba)
        {
            uint fmt = D3D12Native.DXGI_FORMAT_R8G8B8A8_UNORM;
            D3D12Native.D3D12_RESOURCE_DESC desc = D3D12Native.D3D12_RESOURCE_DESC.Tex2D(fmt, w, h, 0, 1);
            IntPtr tex = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, desc, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST);
            D3D12Native.D3D12_PLACED_SUBRESOURCE_FOOTPRINT fp;
            uint numRows; ulong rowSize, totalBytes;
            D3D12Native.GetCopyableFootprints(_device, ref desc, out fp, out numRows, out rowSize, out totalBytes);

            IntPtr up = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer(totalBytes, 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
            _tempUploads.Add(up);
            byte* dst = (byte*)D3D12Native.Map(up);
            int rowBytes = (int)w * 4;
            fixed (byte* src = rgba)
            {
                for (int y = 0; y < (int)h; y++)
                    Buffer.MemoryCopy(src + y * rowBytes, dst + y * (int)fp.Footprint.RowPitch, rowBytes, rowBytes);
            }
            D3D12Native.Unmap(up);

            D3D12Native.D3D12_TEXTURE_COPY_LOCATION dstLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = tex, Type = 0, SubresourceIndex = 0 };
            D3D12Native.D3D12_TEXTURE_COPY_LOCATION srcLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = up, Type = 1, PlacedFootprint = fp };
            D3D12Native.CopyTextureRegion(_cmdList, ref dstLoc, ref srcLoc);
            D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.Transition(tex, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE));
            return tex;
        }

        private IntPtr UploadTexture2DFloat(uint format, uint w, uint h, float[] data, int comps)
        {
            D3D12Native.D3D12_RESOURCE_DESC desc = D3D12Native.D3D12_RESOURCE_DESC.Tex2D(format, w, h, 0, 1);
            IntPtr tex = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, desc, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST);
            D3D12Native.D3D12_PLACED_SUBRESOURCE_FOOTPRINT fp;
            uint numRows; ulong rowSize, totalBytes;
            D3D12Native.GetCopyableFootprints(_device, ref desc, out fp, out numRows, out rowSize, out totalBytes);

            IntPtr up = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer(totalBytes, 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
            _tempUploads.Add(up);
            byte* dst = (byte*)D3D12Native.Map(up);
            fixed (float* src = data)
            {
                for (int y = 0; y < (int)h; y++)
                {
                    float* dstRow = (float*)(dst + y * (int)fp.Footprint.RowPitch);
                    float* srcRow = src + y * (int)w * comps;
                    int count = (int)w * comps;
                    for (int k = 0; k < count; k++) dstRow[k] = srcRow[k];
                }
            }
            D3D12Native.Unmap(up);

            D3D12Native.D3D12_TEXTURE_COPY_LOCATION dstLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = tex, Type = 0, SubresourceIndex = 0 };
            D3D12Native.D3D12_TEXTURE_COPY_LOCATION srcLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = up, Type = 1, PlacedFootprint = fp };
            D3D12Native.CopyTextureRegion(_cmdList, ref dstLoc, ref srcLoc);
            D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.Transition(tex, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE));
            return tex;
        }

        private void EnsurePrintTexture(FretboardScene scene)
        {
            byte[] inkSnap, lumSnap;
            int snapW, snapH;
            bool dirty;
            scene.CopyInkForUpload(out inkSnap, out lumSnap, out snapW, out snapH, out dirty);
            if (snapW <= 0 || snapH <= 0 || inkSnap == null) return;

            if (_printTex != IntPtr.Zero && _printTexW == snapW && _printTexH == snapH)
            {
                if (!dirty) return;
                D3D12Native.ResourceBarriers(_cmdList, new[] {
                    D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_printTex, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST),
                    D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_lumTex, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST)
                });
            }
            else
            {
                D3D12Native.Release(ref _printTex);
                D3D12Native.Release(ref _printUpload);
                D3D12Native.Release(ref _lumTex);
                D3D12Native.Release(ref _lumUpload);
                _printTexW = snapW;
                _printTexH = snapH;
                D3D12Native.D3D12_RESOURCE_DESC desc = D3D12Native.D3D12_RESOURCE_DESC.Tex2D(D3D12Native.DXGI_FORMAT_R8G8B8A8_UNORM, (ulong)_printTexW, (uint)_printTexH, 0, 1);
                _printTex = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, desc, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST);
                _lumTex = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT, desc, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST);
                uint numRows; ulong rowSize, totalBytes;
                D3D12Native.GetCopyableFootprints(_device, ref desc, out _printFootprint, out numRows, out rowSize, out totalBytes);
                _printUpload = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer(totalBytes, 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
                _lumUpload = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_UPLOAD, D3D12Native.D3D12_RESOURCE_DESC.Buffer(totalBytes, 0), D3D12Native.D3D12_RESOURCE_STATE_GENERIC_READ);
                WriteTex2DSRV(4, _printTex, D3D12Native.DXGI_FORMAT_R8G8B8A8_UNORM);
                WriteTex2DSRV(10, _lumTex, D3D12Native.DXGI_FORMAT_R8G8B8A8_UNORM);
            }

            UploadBytesToTex(_printTex, _printUpload, inkSnap);
            byte[] lumSrc = lumSnap ?? new byte[_printTexW * _printTexH * 4];
            UploadBytesToTex(_lumTex, _lumUpload, lumSrc);

            D3D12Native.ResourceBarriers(_cmdList, new[] {
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_printTex, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE),
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_lumTex, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE)
            });
        }

        private void UploadBytesToTex(IntPtr tex, IntPtr uploadBuf, byte[] rgba)
        {
            byte* dst = (byte*)D3D12Native.Map(uploadBuf);
            fixed (byte* src = rgba)
            {
                int rowBytes = _printTexW * 4;
                for (int y = 0; y < _printTexH; y++)
                    Buffer.MemoryCopy(src + y * rowBytes, dst + y * (int)_printFootprint.Footprint.RowPitch, rowBytes, rowBytes);
            }
            D3D12Native.Unmap(uploadBuf);

            D3D12Native.D3D12_TEXTURE_COPY_LOCATION dstLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = tex, Type = 0, SubresourceIndex = 0 };
            D3D12Native.D3D12_TEXTURE_COPY_LOCATION srcLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = uploadBuf, Type = 1, PlacedFootprint = _printFootprint };
            D3D12Native.CopyTextureRegion(_cmdList, ref dstLoc, ref srcLoc);
        }

        public void Resize(uint w, uint h)
        {
            if (w == 0 || h == 0 || (w == _width && h == _height)) return;
            WaitForGPU();
            if (_swapChain != IntPtr.Zero)
            {
                for (uint i = 0; i < BackBufferCount; i++) D3D12Native.Release(ref _backBuffers[i]);
                D3D12Native.SwapChainResize(_swapChain, BackBufferCount, w, h);
                for (uint i = 0; i < BackBufferCount; i++) _backBuffers[i] = D3D12Native.SwapChainGetBuffer(_swapChain, i);
            }
            ResizeRenderTargets(w, h);
            _frameIdx = 0;
            _accumCount = 0;
        }

        private void ResizeRenderTargets(uint w, uint h)
        {
            _width = w; _height = h;
            _bloomW = Math.Max(1u, (w + 3u) / 4u);
            _bloomH = Math.Max(1u, (h + 3u) / 4u);
            D3D12Native.Release(ref _lightingA); D3D12Native.Release(ref _lightingB);
            D3D12Native.Release(ref _albedoA); D3D12Native.Release(ref _gbufA);
            D3D12Native.Release(ref _reservoirA); D3D12Native.Release(ref _reservoirB); D3D12Native.Release(ref _momentsA);
            D3D12Native.Release(ref _bloomTex); D3D12Native.Release(ref _finalOut);
            D3D12Native.Release(ref _bloomPing); D3D12Native.Release(ref _bloomPong);
            D3D12Native.Release(ref _lightingPrev); D3D12Native.Release(ref _gbufPrev);
            D3D12Native.Release(ref _reservoirPrev); D3D12Native.Release(ref _momentsPrev);
            D3D12Native.Release(ref _readbackBuf);

            uint f16 = D3D12Native.DXGI_FORMAT_R16G16B16A16_FLOAT;
            uint f32 = D3D12Native.DXGI_FORMAT_R32G32B32A32_FLOAT;
            uint u8 = D3D12Native.DXGI_FORMAT_R8G8B8A8_UNORM;

            _lightingA = CreateRT(f32, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _lightingB = CreateRT(f16, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _albedoA = CreateRT(f16, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _gbufA = CreateRT(f16, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _reservoirA = CreateRT(f32, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _reservoirB = CreateRT(f32, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _momentsA = CreateRT(f16, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _bloomTex = CreateRT(f16, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);
            _finalOut = CreateRT(u8, w, h, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS);

            _bloomPing = CreateRT(f16, _bloomW, _bloomH, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE);
            _bloomPong = CreateRT(f16, _bloomW, _bloomH, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE);

            _lightingPrev = CreateRT(f32, w, h, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE);
            _gbufPrev = CreateRT(f16, w, h, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE);
            _reservoirPrev = CreateRT(f32, w, h, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE);
            _momentsPrev = CreateRT(f16, w, h, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE);

            D3D12Native.D3D12_RESOURCE_DESC finalDesc = D3D12Native.D3D12_RESOURCE_DESC.Tex2D(u8, w, h, D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS, 1);
            uint nr; ulong rs, tb;
            D3D12Native.GetCopyableFootprints(_device, ref finalDesc, out _finalFootprint, out nr, out rs, out tb);
            _readbackBuf = D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_READBACK, D3D12Native.D3D12_RESOURCE_DESC.Buffer(tb, 0), D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST);

            // SRVs t6..t9 and t11..t12
            WriteTex2DSRV(6, _lightingPrev, f32);
            WriteTex2DSRV(7, _gbufPrev, f16);
            WriteTex2DSRV(8, _reservoirPrev, f32);
            WriteTex2DSRV(9, _momentsPrev, f16);
            WriteTex2DSRV(11, _bloomPing, f16);
            WriteTex2DSRV(12, _bloomPong, f16);

            // UAVs u2..u12 (heap slots 17..27)
            WriteTex2DUAV(17, _lightingA, f32);
            WriteTex2DUAV(18, _albedoA, f16);
            WriteTex2DUAV(19, _gbufA, f16);
            WriteTex2DUAV(20, _reservoirA, f32);
            WriteTex2DUAV(21, _lightingB, f16);
            WriteTex2DUAV(22, _finalOut, u8);
            WriteTex2DUAV(23, _momentsA, f16);
            WriteTex2DUAV(24, _bloomTex, f16);
            WriteTex2DUAV(25, _bloomPing, f16);
            WriteTex2DUAV(26, _bloomPong, f16);
            WriteTex2DUAV(27, _reservoirB, f32);
        }

        private IntPtr CreateRT(uint fmt, uint w, uint h, int initState)
        {
            return D3D12Native.CreateCommittedResource(_device, D3D12Native.D3D12_HEAP_TYPE_DEFAULT,
                D3D12Native.D3D12_RESOURCE_DESC.Tex2D(fmt, w, h, D3D12Native.D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS, 1), initState);
        }

        private static ulong HashMix(ulong h, ulong v)
        {
            h ^= v;
            h *= 1099511628211ul;
            return h;
        }

        private static ulong HashFloat(ulong h, float f)
        {
            int q = (int)Math.Round(f * 2048.0f);
            return HashMix(h, (ulong)(uint)q);
        }

        private ulong ComputeSceneHash(FretboardScene scene, int pieceCount, bool inkWasDirty)
        {
            ulong h = 14695981039346656037ul;
            h = HashMix(h, (ulong)(inkWasDirty ? 1 : 0));
            h = HashMix(h, (ulong)scene.PresetIndex);
            h = HashMix(h, (ulong)(scene.NightRoom ? 1 : 0));
            h = HashMix(h, (ulong)(scene.StudyLampOn ? 1 : 0));
            h = HashMix(h, (ulong)scene.LightRigMode);
            h = HashMix(h, (ulong)(scene.AnalyticalNeckOn ? 1 : 0));
            h = HashMix(h, (ulong)(scene.LeftHanded ? 1 : 0));
            h = HashMix(h, (ulong)scene.StringCount);
            h = HashMix(h, (ulong)scene.FretCount);
            h = HashMix(h, (ulong)pieceCount);
            h = HashFloat(h, scene.BoardW);
            h = HashFloat(h, scene.BoardH);
            h = HashFloat(h, scene.CameraZoom);
            h = HashFloat(h, scene.CameraPanX);
            h = HashFloat(h, scene.CameraPanY);
            h = HashFloat(h, scene.CameraTiltY);
            h = HashFloat(h, scene.StudyCurX);
            h = HashFloat(h, scene.StudyCurY);
            for (int s = 0; s < 8; s++)
            {
                h = HashFloat(h, scene.StringGlow[s]);
                h = HashFloat(h, scene.StringSpread[s]);
                h = HashFloat(h, scene.StringKick[s]);
                h = HashFloat(h, scene.StringBendY[s]);
                h = HashFloat(h, scene.StringLoad[s]);
                if (scene.StringSpread[s] > 0.0005f || Math.Abs(scene.StringKick[s]) > 0.0005f || scene.StringLoad[s] > 0.002f)
                {
                    h = HashFloat(h, scene.StringPhase[s]);
                    h = HashFloat(h, scene.StringShimmer[s]);
                    h = HashFloat(h, scene.StringSurge[s]);
                    h = HashFloat(h, scene.StringA2[s]);
                }
                h = HashFloat(h, scene.CardLamp[s]);
            }
            for (int i = 0; i < pieceCount; i++)
            {
                PieceGPU p = _cpuPieces[i];
                h = HashFloat(h, p.X);
                h = HashFloat(h, p.Y);
                h = HashFloat(h, p.ZLift);
                h = HashFloat(h, p.Radius);
                h = HashFloat(h, p.ShapeKind);
                h = HashFloat(h, p.Intensity);
                h = HashFloat(h, p.TiltX);
                h = HashFloat(h, p.TiltY);
                h = HashFloat(h, p.BaseR);
                h = HashFloat(h, p.BaseG);
                h = HashFloat(h, p.BaseB);
                h = HashFloat(h, p.MaterialMode);
                h = HashFloat(h, p.GlyphIndex);
                h = HashFloat(h, p.SeatAmt);
            }
            return h;
        }

        public void ResetAccumulation()
        {
            _accumCount = 0;
            _lastSceneHash = 0;
        }

        public void RenderFrame(FretboardScene scene, bool present, string savePngPath, float fps)
        {
            D3D12Native.ResetAllocator(_alloc);
            D3D12Native.ResetCmdList(_cmdList, _alloc);

            if (_tempUploads.Count > 0)
            {
                for (int i = 0; i < _tempUploads.Count; i++) { IntPtr p = _tempUploads[i]; D3D12Native.Release(ref p); }
                _tempUploads.Clear();
            }

            bool inkWasDirty = scene.InkDirty;
            if (inkWasDirty) EnsurePrintTexture(scene);
            if (scene.SceneDirty) { _accumCount = 0; _lastSceneHash = 0; scene.SceneDirty = false; }

            int pieceCount = scene.PackGPUData(_cpuPieces);
            ulong curHash = ComputeSceneHash(scene, pieceCount, inkWasDirty);
            if (curHash != _lastSceneHash)
            {
                _accumCount = 0;
                _lastSceneHash = curHash;
            }
            if (pieceCount > 0)
            {
                void* pDst = (void*)D3D12Native.Map(_piecesBuf);
                fixed (PieceGPU* pSrc = _cpuPieces)
                {
                    Buffer.MemoryCopy(pSrc, pDst, MaxPieces * sizeof(PieceGPU), pieceCount * sizeof(PieceGPU));
                }
                D3D12Native.Unmap(_piecesBuf);
            }

            // Update TLAS instances (including hover-lift, tactile seat-down, and physical tilt!)
            D3D12Native.D3D12_RAYTRACING_INSTANCE_DESC* instDst = (D3D12Native.D3D12_RAYTRACING_INSTANCE_DESC*)D3D12Native.Map(_instBuf);
            int tlasCount = Math.Max(1, pieceCount);
            for (int i = 0; i < tlasCount; i++)
            {
                D3D12Native.D3D12_RAYTRACING_INSTANCE_DESC id = new D3D12Native.D3D12_RAYTRACING_INSTANCE_DESC();
                if (i < pieceCount)
                {
                    PieceGPU p = _cpuPieces[i];
                    float r = p.Radius;
                    float cx = (float)Math.Cos(p.TiltX), sx = (float)Math.Sin(p.TiltX);
                    float cy = (float)Math.Cos(p.TiltY), sy = (float)Math.Sin(p.TiltY);
                    id.Transform[0] = cx * r;        id.Transform[1] = (sx * sy) * r; id.Transform[2] = (sx * cy) * r; id.Transform[3] = p.X;
                    id.Transform[4] = 0f;            id.Transform[5] = cy * r;        id.Transform[6] = -sy * r;       id.Transform[7] = p.Y;
                    id.Transform[8] = -sx * r;       id.Transform[9] = (cx * sy) * r; id.Transform[10] = (cx * cy) * r; id.Transform[11] = p.ZLift;
                    id.InstanceIDAndMask = ((uint)i & 0xFFFFFFu) | (0xFFu << 24);
                    int sh = Math.Max(0, Math.Min(3, (int)Math.Round(p.ShapeKind)));
                    id.AccelerationStructure = _blasVA[sh];
                }
                else
                {
                    id.Transform[0] = 0.001f; id.Transform[5] = 0.001f; id.Transform[10] = 0.001f;
                    id.Transform[3] = -9999f;
                    id.InstanceIDAndMask = 0;
                    id.AccelerationStructure = _blasVA[0];
                }
                instDst[i] = id;
            }
            D3D12Native.Unmap(_instBuf);

            D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_DESC tlasBuild = new D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_DESC
            {
                DestAccelerationStructureData = D3D12Native.GetGPUVirtualAddress(_tlas),
                Inputs = new D3D12Native.D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS
                {
                    Type = D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_TYPE_TOP_LEVEL,
                    Flags = D3D12Native.D3D12_RAYTRACING_ACCELERATION_STRUCTURE_BUILD_FLAG_PREFER_FAST_BUILD,
                    NumDescs = (uint)tlasCount,
                    DescsLayout = D3D12Native.D3D12_ELEMENTS_LAYOUT_ARRAY,
                    DataPtr = D3D12Native.GetGPUVirtualAddress(_instBuf)
                },
                ScratchAccelerationStructureData = D3D12Native.GetGPUVirtualAddress(_tlasScratch)
            };
            D3D12Native.BuildRTAS(_cmdList, ref tlasBuild);
            D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.UAV(_tlas));

            // Upload frame constants (3 x 512-byte slots for À-Trous passes 0, 1, 2)
            float[] apertures = { 0.0f, 0.06f, 0.22f };
            uint flags = (scene.EnableSpectral ? 1u : 0u) |
                         (scene.EnableVolumetricSSS ? 2u : 0u) |
                         (scene.EnableCaustics ? 4u : 0u) |
                         (scene.EnableReSTIRDenoise ? 8u : 0u) |
                         (scene.EnableMicroPaper ? 16u : 0u) |
                         (scene.ShowHUD ? 32u : 0u);

            int strCount = Math.Max(1, Math.Min(8, scene.StringCount));
            float[] syArr = scene.StringYs;
            Func<int, float> getSY = (int si) => (syArr != null && si < syArr.Length) ? syArr[si] : 0f;

            byte* cbBase = (byte*)D3D12Native.Map(_cbBuf);
            for (uint pass = 0; pass < 3; pass++)
            {
                FrameConstants fc = new FrameConstants
                {
                    Width = _width, Height = _height, FrameIdx = _frameIdx, AccumCount = _accumCount,
                    BoardW = scene.BoardW, BoardH = scene.BoardH, TiltY = scene.CameraTiltY, Night = scene.NightRoom ? 1f : 0f,
                    CamCenterX = scene.CameraPanX, CamCenterY = scene.CameraPanY, CamZoom = scene.CameraZoom,
                    Aperture = apertures[Math.Max(0, Math.Min(2, scene.ApertureMode))],
                    StudyX = scene.StudyCurX, StudyY = scene.StudyCurY, StudySizeX = scene.StudySizeX, StudySizeY = scene.StudySizeY,
                    StudyOn = scene.StudyLampOn ? 1u : 0u, PieceCount = (uint)pieceCount, Flags = flags,
                    Time = (float)(_frameIdx / 60.0),
                    CausticW = CausticW, CausticH = CausticH, PassIdx = pass, PrintW = (uint)_printTexW,
                    PrintH = (uint)_printTexH, Fps = fps, GpuMs = (float)LastGpuMs, Preset = (uint)scene.PresetIndex,
                    StudyAimX = scene.StudyAimX, StudyAimY = scene.StudyAimY,
                    FretCount = (uint)scene.FretCount, AnalyticalNeck = scene.AnalyticalNeckOn ? 1u : 0u,
                    NeckLeft = scene.NeckLeft, NeckRight = scene.NeckRight, NeckTop = scene.NeckTop, NeckBot = scene.NeckBot,
                    StrY0 = getSY(0), StrY1 = getSY(1), StrY2 = getSY(2), StrY3 = getSY(3),
                    StrY4 = getSY(4), StrY5 = getSY(5), StrY6 = getSY(6), StrY7 = getSY(7),
                    StrGlow0 = scene.StringGlow[0], StrGlow1 = scene.StringGlow[1], StrGlow2 = scene.StringGlow[2], StrGlow3 = scene.StringGlow[3],
                    StrGlow4 = scene.StringGlow[4], StrGlow5 = scene.StringGlow[5], StrGlow6 = scene.StringGlow[6], StrGlow7 = scene.StringGlow[7],
                    CardLamp0 = scene.CardLamp[0], CardLamp1 = scene.CardLamp[1], CardLamp2 = scene.CardLamp[2], CardLamp3 = scene.CardLamp[3],
                    CardLamp4 = scene.CardLamp[4], CardLamp5 = scene.CardLamp[5], CardLamp6 = scene.CardLamp[6], CardLamp7 = scene.CardLamp[7],
                    M3Y = scene.M3Y, JamStripBotY = scene.JamStripBotY,
                    ActiveCardIdx = scene.ActiveJamCard, LeftHanded = scene.LeftHanded ? 1f : 0f,
                    BloomW = _bloomW, BloomH = _bloomH, LightRigMode = (uint)((scene.LightRigMode % 3 + 3) % 3),
                    StringCount = (uint)strCount,
                    ExternalMode = scene.HasExternalInk ? 1u : 0u,
                    CardCount = (uint)Math.Max(0, Math.Min(8, scene.ExternalCardCount)),
                    StringStyleMask = scene.StringStyleMask,
                    ShortStrInfo = scene.ShortStrInfo
                };
                for (int s = 0; s < 8; s++)
                {
                    fc.StringWave[s * 4 + 0] = scene.StringStopX[s];
                    fc.StringWave[s * 4 + 1] = scene.StringAmp[s];
                    fc.StringWave[s * 4 + 2] = scene.StringPhase[s];
                    fc.StringWave[s * 4 + 3] = scene.StringBendY[s];
                    fc.StringLightCol[s * 4 + 0] = scene.StringLightR[s];
                    fc.StringLightCol[s * 4 + 1] = scene.StringLightG[s];
                    fc.StringLightCol[s * 4 + 2] = scene.StringLightB[s];
                    fc.StringLightCol[s * 4 + 3] = scene.StringLightX[s];
                    fc.StringOptical[s * 4 + 0] = scene.StringSpread[s];
                    fc.StringOptical[s * 4 + 1] = scene.StringKick[s];
                    fc.StringOptical[s * 4 + 2] = scene.StringShimmer[s];
                    fc.StringOptical[s * 4 + 3] = scene.StringSurge[s];
                    fc.StringNibExtra[s * 4 + 0] = scene.StringFront[s];
                    fc.StringNibExtra[s * 4 + 1] = scene.StringLoad[s];
                    fc.StringNibExtra[s * 4 + 2] = scene.StringA2[s];
                    fc.StringNibExtra[s * 4 + 3] = scene.StringGrainSeed[s];
                    fc.CardRects[s * 4 + 0] = scene.CardRects[s * 4 + 0];
                    fc.CardRects[s * 4 + 1] = scene.CardRects[s * 4 + 1];
                    fc.CardRects[s * 4 + 2] = scene.CardRects[s * 4 + 2];
                    fc.CardRects[s * 4 + 3] = scene.CardRects[s * 4 + 3];
                }
                int fLen = Math.Min(24, scene.FretXs != null ? scene.FretXs.Length : 0);
                for (int f = 0; f < fLen; f++) fc.FretX[f] = scene.FretXs[f];

                *(FrameConstants*)(cbBase + pass * CbSlotSize) = fc;
            }
            D3D12Native.Unmap(_cbBuf);

            ulong cbVA = D3D12Native.GetGPUVirtualAddress(_cbBuf);
            D3D12Native.SetComputeRootSignature(_cmdList, _rootSig);
            D3D12Native.SetDescriptorHeaps(_cmdList, _heap);
            D3D12Native.SetComputeRootCBV(_cmdList, 0, cbVA);
            D3D12Native.SetComputeRootDescriptorTable(_cmdList, 1, _gpuDescBase);
            D3D12Native.SetComputeRootDescriptorTable(_cmdList, 2, _gpuDescBase + 15u * _descInc);

            // GPU Timestamp Start
            D3D12Native.EndQuery(_cmdList, _queryHeap, 0);

            uint gx = (_width + 7) / 8, gy = (_height + 7) / 8;

            // 1. Opal-Canon Hardware DXR Path Tracer (4x RGSS in-frame AA + progressive full-HDR accumulation -> _lightingA)
            D3D12Native.SetPipelineState(_cmdList, _psoPathTrace);
            D3D12Native.Dispatch(_cmdList, gx, gy, 1);
            D3D12Native.ResourceBarriers(_cmdList, new[] {
                D3D12Native.D3D12_RESOURCE_BARRIER.UAV(_lightingA)
            });

            // 2. Separable Quarter-Res Gaussian Optical PSF Pyramid + Opal film.glsl (throughLens + printDensity -> _finalOut)
            uint bgx = (_bloomW + 7u) / 8u, bgy = (_bloomH + 7u) / 8u;
            D3D12Native.SetComputeRootCBV(_cmdList, 0, cbVA);
            D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_bloomPing, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS));
            D3D12Native.SetPipelineState(_cmdList, _psoBloomDown);
            D3D12Native.Dispatch(_cmdList, bgx, bgy, 1);

            D3D12Native.ResourceBarriers(_cmdList, new[] {
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_bloomPing, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE),
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_bloomPong, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS)
            });
            D3D12Native.SetPipelineState(_cmdList, _psoBloomBlurH);
            D3D12Native.Dispatch(_cmdList, bgx, bgy, 1);

            D3D12Native.ResourceBarriers(_cmdList, new[] {
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_bloomPong, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE),
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_bloomPing, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS)
            });
            D3D12Native.SetPipelineState(_cmdList, _psoBloomBlurV);
            D3D12Native.Dispatch(_cmdList, bgx, bgy, 1);

            D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_bloomPing, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE));
            D3D12Native.SetPipelineState(_cmdList, _psoPostFilm);
            D3D12Native.Dispatch(_cmdList, gx, gy, 1);
            D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.UAV(_finalOut));

            // GPU Timestamp End
            D3D12Native.EndQuery(_cmdList, _queryHeap, 1);
            D3D12Native.ResolveQueryData(_cmdList, _queryHeap, 0, 2, _queryReadback, 0);

            // 3. Copy full linear HDR radiance _lightingA -> _lightingPrev for lossless progressive accumulation
            D3D12Native.ResourceBarriers(_cmdList, new[] {
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_lightingA, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS, D3D12Native.D3D12_RESOURCE_STATE_COPY_SOURCE),
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_lightingPrev, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST)
            });
            D3D12Native.CopyResource(_cmdList, _lightingPrev, _lightingA);
            D3D12Native.ResourceBarriers(_cmdList, new[] {
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_lightingA, D3D12Native.D3D12_RESOURCE_STATE_COPY_SOURCE, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS),
                D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_lightingPrev, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST, D3D12Native.D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE)
            });

            if (savePngPath != null)
            {
                D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_finalOut, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS, D3D12Native.D3D12_RESOURCE_STATE_COPY_SOURCE));
                D3D12Native.D3D12_TEXTURE_COPY_LOCATION dstLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = _readbackBuf, Type = 1, PlacedFootprint = _finalFootprint };
                D3D12Native.D3D12_TEXTURE_COPY_LOCATION srcLoc = new D3D12Native.D3D12_TEXTURE_COPY_LOCATION { pResource = _finalOut, Type = 0, SubresourceIndex = 0 };
                D3D12Native.CopyTextureRegion(_cmdList, ref dstLoc, ref srcLoc);
                D3D12Native.ResourceBarrier(_cmdList, D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_finalOut, D3D12Native.D3D12_RESOURCE_STATE_COPY_SOURCE, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS));
            }

            if (present && _swapChain != IntPtr.Zero)
            {
                uint bbIdx = D3D12Native.SwapChainGetCurrentBackBufferIndex(_swapChain);
                IntPtr bb = _backBuffers[bbIdx];
                D3D12Native.ResourceBarriers(_cmdList, new[] {
                    D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_finalOut, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS, D3D12Native.D3D12_RESOURCE_STATE_COPY_SOURCE),
                    D3D12Native.D3D12_RESOURCE_BARRIER.Transition(bb, D3D12Native.D3D12_RESOURCE_STATE_PRESENT, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST)
                });
                D3D12Native.CopyResource(_cmdList, bb, _finalOut);
                D3D12Native.ResourceBarriers(_cmdList, new[] {
                    D3D12Native.D3D12_RESOURCE_BARRIER.Transition(_finalOut, D3D12Native.D3D12_RESOURCE_STATE_COPY_SOURCE, D3D12Native.D3D12_RESOURCE_STATE_UNORDERED_ACCESS),
                    D3D12Native.D3D12_RESOURCE_BARRIER.Transition(bb, D3D12Native.D3D12_RESOURCE_STATE_COPY_DEST, D3D12Native.D3D12_RESOURCE_STATE_PRESENT)
                });
            }

            D3D12Native.Close(_cmdList);
            D3D12Native.ExecuteCommandList(_queue, _cmdList);

            if (present && _swapChain != IntPtr.Zero)
                D3D12Native.SwapChainPresent(_swapChain, 0);

            WaitForGPU();

            ulong* ts = (ulong*)D3D12Native.Map(_queryReadback);
            LastGpuMs = (ts[1] - ts[0]) * 1000.0 / _timestampFreq;
            D3D12Native.Unmap(_queryReadback);

            if (savePngPath != null) SaveReadbackPNG(savePngPath);

            _frameIdx++;
            if (_accumCount < 64u) _accumCount++;
        }

        private void SaveReadbackPNG(string path)
        {
            Directory.CreateDirectory(Path.GetDirectoryName(path));
            byte* pixels = (byte*)D3D12Native.Map(_readbackBuf);
            using (Bitmap bmp = new Bitmap((int)_width, (int)_height, PixelFormat.Format32bppArgb))
            {
                BitmapData bd = bmp.LockBits(new Rectangle(0, 0, (int)_width, (int)_height), ImageLockMode.WriteOnly, PixelFormat.Format32bppArgb);
                for (int y = 0; y < (int)_height; y++)
                {
                    byte* s = pixels + y * (int)_finalFootprint.Footprint.RowPitch;
                    byte* d = (byte*)bd.Scan0 + y * bd.Stride;
                    for (int x = 0; x < (int)_width; x++)
                    {
                        d[x * 4 + 0] = s[x * 4 + 2];
                        d[x * 4 + 1] = s[x * 4 + 1];
                        d[x * 4 + 2] = s[x * 4 + 0];
                        d[x * 4 + 3] = 255;
                    }
                }
                bmp.UnlockBits(bd);
                bmp.Save(path, ImageFormat.Png);
            }
            D3D12Native.Unmap(_readbackBuf);
        }

        private void WriteRTASSRV(int slot, ulong location)
        {
            D3D12Native.D3D12_SHADER_RESOURCE_VIEW_DESC d = new D3D12Native.D3D12_SHADER_RESOURCE_VIEW_DESC
            {
                Format = D3D12Native.DXGI_FORMAT_UNKNOWN,
                ViewDimension = D3D12Native.D3D12_SRV_DIMENSION_RAYTRACING_ACCELERATION_STRUCTURE,
                Shader4ComponentMapping = D3D12Native.D3D12_DEFAULT_SHADER_4_COMPONENT_MAPPING,
                RTASLocation = location
            };
            D3D12Native.CreateSRV(_device, IntPtr.Zero, &d, _cpuDescBase + (ulong)slot * _descInc);
        }

        private void WriteBufferSRV(int slot, IntPtr buf, uint count, uint stride)
        {
            D3D12Native.D3D12_SHADER_RESOURCE_VIEW_DESC d = new D3D12Native.D3D12_SHADER_RESOURCE_VIEW_DESC
            {
                Format = D3D12Native.DXGI_FORMAT_UNKNOWN,
                ViewDimension = D3D12Native.D3D12_SRV_DIMENSION_BUFFER,
                Shader4ComponentMapping = D3D12Native.D3D12_DEFAULT_SHADER_4_COMPONENT_MAPPING,
                BufferNumElements = count,
                BufferStructureByteStride = stride
            };
            D3D12Native.CreateSRV(_device, buf, &d, _cpuDescBase + (ulong)slot * _descInc);
        }

        private void WriteBufferUAV(int slot, IntPtr buf, uint count, uint stride)
        {
            D3D12Native.D3D12_UNORDERED_ACCESS_VIEW_DESC d = new D3D12Native.D3D12_UNORDERED_ACCESS_VIEW_DESC
            {
                Format = D3D12Native.DXGI_FORMAT_UNKNOWN,
                ViewDimension = D3D12Native.D3D12_UAV_DIMENSION_BUFFER,
                BufferNumElements = count,
                BufferStructureByteStride = stride
            };
            D3D12Native.CreateUAV(_device, buf, &d, _cpuDescBase + (ulong)slot * _descInc);
        }

        private void WriteTex2DSRV(int slot, IntPtr tex, uint fmt)
        {
            D3D12Native.D3D12_SHADER_RESOURCE_VIEW_DESC d = new D3D12Native.D3D12_SHADER_RESOURCE_VIEW_DESC
            {
                Format = fmt,
                ViewDimension = D3D12Native.D3D12_SRV_DIMENSION_TEXTURE2D,
                Shader4ComponentMapping = D3D12Native.D3D12_DEFAULT_SHADER_4_COMPONENT_MAPPING,
                Tex2DMipLevels = 1
            };
            D3D12Native.CreateSRV(_device, tex, &d, _cpuDescBase + (ulong)slot * _descInc);
        }

        private void WriteTex2DUAV(int slot, IntPtr tex, uint fmt)
        {
            D3D12Native.D3D12_UNORDERED_ACCESS_VIEW_DESC d = new D3D12Native.D3D12_UNORDERED_ACCESS_VIEW_DESC
            {
                Format = fmt,
                ViewDimension = D3D12Native.D3D12_UAV_DIMENSION_TEXTURE2D
            };
            D3D12Native.CreateUAV(_device, tex, &d, _cpuDescBase + (ulong)slot * _descInc);
        }

        private void WaitForGPU()
        {
            _fenceVal++;
            D3D12Native.QueueSignal(_queue, _fence, _fenceVal);
            if (D3D12Native.GetCompletedValue(_fence) < _fenceVal)
            {
                D3D12Native.SetEventOnCompletion(_fence, _fenceVal, _event);
                D3D12Native.WaitForSingleObject(_event, 0xFFFFFFFF);
            }
        }

        public void Dispose()
        {
            WaitForGPU();
            if (_event != IntPtr.Zero) { D3D12Native.CloseHandle(_event); _event = IntPtr.Zero; }
            for (int i = 0; i < 4; i++)
            {
                D3D12Native.Release(ref _vb[i]); D3D12Native.Release(ref _ib[i]);
                D3D12Native.Release(ref _blas[i]); D3D12Native.Release(ref _blasScratch[i]);
            }
            for (int i = 0; i < BackBufferCount; i++) D3D12Native.Release(ref _backBuffers[i]);
            D3D12Native.Release(ref _swapChain);
            D3D12Native.Release(ref _tlas); D3D12Native.Release(ref _tlasScratch);
            D3D12Native.Release(ref _instBuf); D3D12Native.Release(ref _piecesBuf); D3D12Native.Release(ref _cbBuf);
            D3D12Native.Release(ref _probeTex); D3D12Native.Release(ref _glyphTex);
            D3D12Native.Release(ref _fibreTex); D3D12Native.Release(ref _lensTex);
            D3D12Native.Release(ref _printTex); D3D12Native.Release(ref _printUpload);
            D3D12Native.Release(ref _lumTex); D3D12Native.Release(ref _lumUpload);
            D3D12Native.Release(ref _causticsAtomic); D3D12Native.Release(ref _causticsOut);
            D3D12Native.Release(ref _lightingA); D3D12Native.Release(ref _lightingB);
            D3D12Native.Release(ref _albedoA); D3D12Native.Release(ref _gbufA);
            D3D12Native.Release(ref _reservoirA); D3D12Native.Release(ref _reservoirB); D3D12Native.Release(ref _momentsA);
            D3D12Native.Release(ref _bloomTex); D3D12Native.Release(ref _finalOut);
            D3D12Native.Release(ref _bloomPing); D3D12Native.Release(ref _bloomPong);
            D3D12Native.Release(ref _lightingPrev); D3D12Native.Release(ref _gbufPrev);
            D3D12Native.Release(ref _reservoirPrev); D3D12Native.Release(ref _momentsPrev);
            D3D12Native.Release(ref _readbackBuf);
            D3D12Native.Release(ref _psoClearCaustics); D3D12Native.Release(ref _psoCausticsPhoton);
            D3D12Native.Release(ref _psoResolveCaustics); D3D12Native.Release(ref _psoPathTrace);
            D3D12Native.Release(ref _psoReSTIRSpatial); D3D12Native.Release(ref _psoTemporalAccum); D3D12Native.Release(ref _psoDenoise);
            D3D12Native.Release(ref _psoBloomDown); D3D12Native.Release(ref _psoBloomBlurH);
            D3D12Native.Release(ref _psoBloomBlurV); D3D12Native.Release(ref _psoPostFilm);
            D3D12Native.Release(ref _rootSig); D3D12Native.Release(ref _heap);
            D3D12Native.Release(ref _queryReadback); D3D12Native.Release(ref _queryHeap);
            D3D12Native.Release(ref _fence); D3D12Native.Release(ref _cmdList);
            D3D12Native.Release(ref _alloc); D3D12Native.Release(ref _queue); D3D12Native.Release(ref _device);
        }
    }
}

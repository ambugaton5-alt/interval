using System;
using System.Runtime.InteropServices;

namespace IntervalDXR
{
    public static unsafe class D3D12Native
    {
        public static readonly Guid IID_IDXGIFactory4 = new Guid("1bc6ea02-ef36-464f-bf0c-21ca39e5168a");
        public static readonly Guid IID_IDXGISwapChain3 = new Guid("94d99bdb-f1f8-4ab0-b236-7da0170edab1");
        public static readonly Guid IID_ID3D12Device5 = new Guid("8b4f173b-2fea-4b80-8f58-4307191ab95d");
        public static readonly Guid IID_ID3D12CommandQueue = new Guid("0ec870a6-5d7e-4c22-8cfc-5baae07616ed");
        public static readonly Guid IID_ID3D12CommandAllocator = new Guid("6102dee4-af59-4b09-b999-b44d73f09b24");
        public static readonly Guid IID_ID3D12GraphicsCommandList4 = new Guid("8754318e-d3a9-4541-98cf-645b50dc4874");
        public static readonly Guid IID_ID3D12DescriptorHeap = new Guid("8efb471d-616c-4f49-90f7-127bb763fa51");
        public static readonly Guid IID_ID3D12Resource = new Guid("696442be-a72e-4059-bc79-5b5c98040fad");
        public static readonly Guid IID_ID3D12Fence = new Guid("0a753dcf-c4d8-4b91-adf6-be5a60d95a76");
        public static readonly Guid IID_ID3D12RootSignature = new Guid("c54a6b66-72df-4ee8-8be5-a946a1429214");
        public static readonly Guid IID_ID3D12PipelineState = new Guid("765a30f3-f624-4c6f-a828-ace948622445");
        public static readonly Guid IID_ID3D12QueryHeap = new Guid("0d9658ae-ed45-469e-a61d-970ec583cab4");

        public static readonly Guid CLSID_DxcCompiler = new Guid("73e22d93-e6ce-47f3-b5bf-f0664f39c1b0");
        public static readonly Guid IID_IDxcCompiler3 = new Guid("228b4687-5a6a-4730-900c-9702b2203f54");
        public static readonly Guid IID_IDxcResult = new Guid("58346cda-dde7-4497-9461-6f87af5e0659");
        public static readonly Guid IID_IDxcBlob = new Guid("8ba5fb08-5195-40e2-ac58-0d989c3a0102");
        public static readonly Guid IID_IDxcBlobUtf8 = new Guid("3da636c9-ba71-4024-a301-30cbf125305b");

        [DllImport("d3d12.dll")]
        public static extern int D3D12CreateDevice(IntPtr pAdapter, uint MinimumFeatureLevel, ref Guid riid, out IntPtr ppDevice);

        [DllImport("d3d12.dll")]
        public static extern int D3D12SerializeRootSignature(ref D3D12_ROOT_SIGNATURE_DESC pRootSignature, uint Version, out IntPtr ppBlob, out IntPtr ppErrorBlob);

        [DllImport("dxgi.dll")]
        public static extern int CreateDXGIFactory1(ref Guid riid, out IntPtr ppFactory);

        [DllImport("dxcompiler.dll", CallingConvention = CallingConvention.StdCall)]
        public static extern int DxcCreateInstance(ref Guid rclsid, ref Guid riid, out IntPtr ppv);

        [DllImport("kernel32.dll", SetLastError = true)]
        public static extern IntPtr CreateEventW(IntPtr lpEventAttributes, int bManualReset, int bInitialState, IntPtr lpName);

        [DllImport("kernel32.dll", SetLastError = true)]
        public static extern uint WaitForSingleObject(IntPtr hHandle, uint dwMilliseconds);

        [DllImport("kernel32.dll", SetLastError = true)]
        public static extern int CloseHandle(IntPtr hObject);

        public const uint D3D_FEATURE_LEVEL_12_1 = 0xc100;
        public const uint D3D_ROOT_SIGNATURE_VERSION_1 = 1;
        public const uint D3D12_DEFAULT_SHADER_4_COMPONENT_MAPPING = 5768;

        public const uint DXGI_FORMAT_UNKNOWN = 0;
        public const uint DXGI_FORMAT_R32G32B32A32_FLOAT = 2;
        public const uint DXGI_FORMAT_R32G32B32A32_UINT = 3;
        public const uint DXGI_FORMAT_R32G32B32_FLOAT = 6;
        public const uint DXGI_FORMAT_R16G16B16A16_FLOAT = 10;
        public const uint DXGI_FORMAT_R32G32_FLOAT = 16;
        public const uint DXGI_FORMAT_R8G8B8A8_UNORM = 28;
        public const uint DXGI_FORMAT_R8G8B8A8_UNORM_SRGB = 29;
        public const uint DXGI_FORMAT_R32_FLOAT = 41;
        public const uint DXGI_FORMAT_R32_UINT = 42;
        public const uint DXGI_FORMAT_R16_FLOAT = 54;
        public const uint DXGI_FORMAT_R8_UNORM = 61;

        public const int D3D12_HEAP_TYPE_DEFAULT = 1;
        public const int D3D12_HEAP_TYPE_UPLOAD = 2;
        public const int D3D12_HEAP_TYPE_READBACK = 3;

        public const int D3D12_RESOURCE_DIMENSION_BUFFER = 1;
        public const int D3D12_RESOURCE_DIMENSION_TEXTURE2D = 3;

        public const int D3D12_TEXTURE_LAYOUT_UNKNOWN = 0;
        public const int D3D12_TEXTURE_LAYOUT_ROW_MAJOR = 1;

        public const int D3D12_RESOURCE_FLAG_NONE = 0;
        public const int D3D12_RESOURCE_FLAG_ALLOW_UNORDERED_ACCESS = 0x4;

        public const int D3D12_RESOURCE_STATE_COMMON = 0;
        public const int D3D12_RESOURCE_STATE_GENERIC_READ = 0x1 | 0x2 | 0x40 | 0x80 | 0x200 | 0x800;
        public const int D3D12_RESOURCE_STATE_UNORDERED_ACCESS = 0x8;
        public const int D3D12_RESOURCE_STATE_NON_PIXEL_SHADER_RESOURCE = 0x40;
        public const int D3D12_RESOURCE_STATE_COPY_DEST = 0x400;
        public const int D3D12_RESOURCE_STATE_COPY_SOURCE = 0x800;
        public const int D3D12_RESOURCE_STATE_PRESENT = 0;
        public const int D3D12_RESOURCE_STATE_RAYTRACING_ACCELERATION_STRUCTURE = 0x400000;

        public const int D3D12_COMMAND_LIST_TYPE_DIRECT = 0;
        public const int D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV = 0;
        public const int D3D12_DESCRIPTOR_HEAP_FLAG_SHADER_VISIBLE = 1;

        public const int D3D12_DESCRIPTOR_RANGE_TYPE_SRV = 0;
        public const int D3D12_DESCRIPTOR_RANGE_TYPE_UAV = 1;
        public const int D3D12_DESCRIPTOR_RANGE_TYPE_CBV = 2;

        public const int D3D12_ROOT_PARAMETER_TYPE_DESCRIPTOR_TABLE = 0;
        public const int D3D12_ROOT_PARAMETER_TYPE_32BIT_CONSTANTS = 1;
        public const int D3D12_ROOT_PARAMETER_TYPE_CBV = 2;
        public const int D3D12_ROOT_PARAMETER_TYPE_SRV = 3;
        public const int D3D12_ROOT_PARAMETER_TYPE_UAV = 4;

        public const int D3D12_SRV_DIMENSION_BUFFER = 1;
        public const int D3D12_SRV_DIMENSION_TEXTURE2D = 4;
        public const int D3D12_SRV_DIMENSION_RAYTRACING_ACCELERATION_STRUCTURE = 11;

        public const int D3D12_UAV_DIMENSION_BUFFER = 1;
        public const int D3D12_UAV_DIMENSION_TEXTURE2D = 4;

        public const int D3D12_RAYTRACING_GEOMETRY_TYPE_TRIANGLES = 0;
        public const int D3D12_RAYTRACING_GEOMETRY_FLAG_OPAQUE = 1;
        public const int D3D12_RAYTRACING_ACCELERATION_STRUCTURE_TYPE_TOP_LEVEL = 0;
        public const int D3D12_RAYTRACING_ACCELERATION_STRUCTURE_TYPE_BOTTOM_LEVEL = 1;
        public const int D3D12_RAYTRACING_ACCELERATION_STRUCTURE_BUILD_FLAG_PREFER_FAST_TRACE = 0x4;
        public const int D3D12_RAYTRACING_ACCELERATION_STRUCTURE_BUILD_FLAG_PREFER_FAST_BUILD = 0x8;
        public const int D3D12_ELEMENTS_LAYOUT_ARRAY = 0;

        public const int D3D12_FEATURE_D3D12_OPTIONS5 = 27;
        public const int D3D12_QUERY_HEAP_TYPE_TIMESTAMP = 1;
        public const int D3D12_QUERY_TYPE_TIMESTAMP = 2;

        public const int DXC_OUT_OBJECT = 1;
        public const int DXC_OUT_ERRORS = 2;

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_COMMAND_QUEUE_DESC
        {
            public int Type;
            public int Priority;
            public int Flags;
            public uint NodeMask;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_DESCRIPTOR_HEAP_DESC
        {
            public int Type;
            public uint NumDescriptors;
            public int Flags;
            public uint NodeMask;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_HEAP_PROPERTIES
        {
            public int Type;
            public int CPUPageProperty;
            public int MemoryPoolPreference;
            public uint CreationNodeMask;
            public uint VisibleNodeMask;

            public static D3D12_HEAP_PROPERTIES For(int type)
            {
                D3D12_HEAP_PROPERTIES h = new D3D12_HEAP_PROPERTIES();
                h.Type = type;
                return h;
            }
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_RESOURCE_DESC
        {
            public int Dimension;
            public ulong Alignment;
            public ulong Width;
            public uint Height;
            public ushort DepthOrArraySize;
            public ushort MipLevels;
            public uint Format;
            public uint SampleCount;
            public uint SampleQuality;
            public int Layout;
            public int Flags;

            public static D3D12_RESOURCE_DESC Buffer(ulong size, int flags)
            {
                D3D12_RESOURCE_DESC d = new D3D12_RESOURCE_DESC();
                d.Dimension = D3D12_RESOURCE_DIMENSION_BUFFER;
                d.Width = size;
                d.Height = 1;
                d.DepthOrArraySize = 1;
                d.MipLevels = 1;
                d.Format = DXGI_FORMAT_UNKNOWN;
                d.SampleCount = 1;
                d.Layout = D3D12_TEXTURE_LAYOUT_ROW_MAJOR;
                d.Flags = flags;
                return d;
            }

            public static D3D12_RESOURCE_DESC Tex2D(uint format, ulong w, uint h, int flags, ushort mips)
            {
                D3D12_RESOURCE_DESC d = new D3D12_RESOURCE_DESC();
                d.Dimension = D3D12_RESOURCE_DIMENSION_TEXTURE2D;
                d.Width = w;
                d.Height = h;
                d.DepthOrArraySize = 1;
                d.MipLevels = mips;
                d.Format = format;
                d.SampleCount = 1;
                d.Layout = D3D12_TEXTURE_LAYOUT_UNKNOWN;
                d.Flags = flags;
                return d;
            }
        }

        [StructLayout(LayoutKind.Explicit, Size = 32)]
        public struct D3D12_RESOURCE_BARRIER
        {
            [FieldOffset(0)] public int Type;
            [FieldOffset(4)] public int Flags;
            [FieldOffset(8)] public IntPtr pResource;
            [FieldOffset(16)] public uint Subresource;
            [FieldOffset(20)] public int StateBefore;
            [FieldOffset(24)] public int StateAfter;

            public static D3D12_RESOURCE_BARRIER Transition(IntPtr res, int before, int after)
            {
                D3D12_RESOURCE_BARRIER b = new D3D12_RESOURCE_BARRIER();
                b.Type = 0;
                b.Flags = 0;
                b.pResource = res;
                b.Subresource = 0xFFFFFFFF;
                b.StateBefore = before;
                b.StateAfter = after;
                return b;
            }

            public static D3D12_RESOURCE_BARRIER UAV(IntPtr res)
            {
                D3D12_RESOURCE_BARRIER b = new D3D12_RESOURCE_BARRIER();
                b.Type = 2;
                b.Flags = 0;
                b.pResource = res;
                return b;
            }
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_DESCRIPTOR_RANGE
        {
            public int RangeType;
            public uint NumDescriptors;
            public uint BaseShaderRegister;
            public uint RegisterSpace;
            public uint OffsetInDescriptorsFromTableStart;
        }

        [StructLayout(LayoutKind.Explicit, Size = 32)]
        public struct D3D12_ROOT_PARAMETER
        {
            [FieldOffset(0)] public int ParameterType;
            [FieldOffset(8)] public uint NumDescriptorRanges;
            [FieldOffset(16)] public IntPtr pDescriptorRanges;
            [FieldOffset(8)] public uint ShaderRegister;
            [FieldOffset(12)] public uint RegisterSpace;
            [FieldOffset(16)] public uint Num32BitValues;
            [FieldOffset(24)] public int ShaderVisibility;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_STATIC_SAMPLER_DESC
        {
            public int Filter;
            public int AddressU;
            public int AddressV;
            public int AddressW;
            public float MipLODBias;
            public uint MaxAnisotropy;
            public int ComparisonFunc;
            public int BorderColor;
            public float MinLOD;
            public float MaxLOD;
            public uint ShaderRegister;
            public uint RegisterSpace;
            public int ShaderVisibility;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_ROOT_SIGNATURE_DESC
        {
            public uint NumParameters;
            public IntPtr pParameters;
            public uint NumStaticSamplers;
            public IntPtr pStaticSamplers;
            public int Flags;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_SHADER_BYTECODE
        {
            public IntPtr pShaderBytecode;
            public UIntPtr BytecodeLength;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_COMPUTE_PIPELINE_STATE_DESC
        {
            public IntPtr pRootSignature;
            public D3D12_SHADER_BYTECODE CS;
            public uint NodeMask;
            public IntPtr pCachedBlob;
            public UIntPtr CachedBlobSizeInBytes;
            public int Flags;
        }

        [StructLayout(LayoutKind.Explicit, Size = 40)]
        public struct D3D12_SHADER_RESOURCE_VIEW_DESC
        {
            [FieldOffset(0)] public uint Format;
            [FieldOffset(4)] public int ViewDimension;
            [FieldOffset(8)] public uint Shader4ComponentMapping;
            [FieldOffset(16)] public ulong BufferFirstElement;
            [FieldOffset(24)] public uint BufferNumElements;
            [FieldOffset(28)] public uint BufferStructureByteStride;
            [FieldOffset(32)] public int BufferFlags;
            [FieldOffset(16)] public uint Tex2DMipLevelsMostDetailed;
            [FieldOffset(20)] public uint Tex2DMipLevels;
            [FieldOffset(24)] public uint Tex2DPlaneSlice;
            [FieldOffset(28)] public float Tex2DResourceMinLODClamp;
            [FieldOffset(16)] public ulong RTASLocation;
        }

        [StructLayout(LayoutKind.Explicit, Size = 40)]
        public struct D3D12_UNORDERED_ACCESS_VIEW_DESC
        {
            [FieldOffset(0)] public uint Format;
            [FieldOffset(4)] public int ViewDimension;
            [FieldOffset(8)] public ulong BufferFirstElement;
            [FieldOffset(16)] public uint BufferNumElements;
            [FieldOffset(20)] public uint BufferStructureByteStride;
            [FieldOffset(24)] public ulong BufferCounterOffsetInBytes;
            [FieldOffset(32)] public int BufferFlags;
            [FieldOffset(8)] public uint Tex2DMipSlice;
            [FieldOffset(12)] public uint Tex2DPlaneSlice;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_SUBRESOURCE_FOOTPRINT
        {
            public uint Format;
            public uint Width;
            public uint Height;
            public uint Depth;
            public uint RowPitch;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_PLACED_SUBRESOURCE_FOOTPRINT
        {
            public ulong Offset;
            public D3D12_SUBRESOURCE_FOOTPRINT Footprint;
        }

        [StructLayout(LayoutKind.Explicit, Size = 48)]
        public struct D3D12_TEXTURE_COPY_LOCATION
        {
            [FieldOffset(0)] public IntPtr pResource;
            [FieldOffset(8)] public int Type;
            [FieldOffset(16)] public D3D12_PLACED_SUBRESOURCE_FOOTPRINT PlacedFootprint;
            [FieldOffset(16)] public uint SubresourceIndex;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct DXGI_SWAP_CHAIN_DESC1
        {
            public uint Width;
            public uint Height;
            public uint Format;
            public int Stereo;
            public uint SampleCount;
            public uint SampleQuality;
            public uint BufferUsage;
            public uint BufferCount;
            public int Scaling;
            public int SwapEffect;
            public int AlphaMode;
            public uint Flags;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_FEATURE_DATA_D3D12_OPTIONS5
        {
            public int SRVOnlyTiledResourceTier3;
            public int RenderPassesTier;
            public int RaytracingTier;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_QUERY_HEAP_DESC
        {
            public int Type;
            public uint Count;
            public uint NodeMask;
        }

        [StructLayout(LayoutKind.Explicit, Size = 56)]
        public struct D3D12_RAYTRACING_GEOMETRY_DESC
        {
            [FieldOffset(0)] public int Type;
            [FieldOffset(4)] public int Flags;
            [FieldOffset(8)] public ulong Transform3x4;
            [FieldOffset(16)] public uint IndexFormat;
            [FieldOffset(20)] public uint VertexFormat;
            [FieldOffset(24)] public uint IndexCount;
            [FieldOffset(28)] public uint VertexCount;
            [FieldOffset(32)] public ulong IndexBuffer;
            [FieldOffset(40)] public ulong VertexBufferAddress;
            [FieldOffset(48)] public ulong VertexBufferStride;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS
        {
            public int Type;
            public int Flags;
            public uint NumDescs;
            public int DescsLayout;
            public ulong DataPtr;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_DESC
        {
            public ulong DestAccelerationStructureData;
            public D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS Inputs;
            public ulong SourceAccelerationStructureData;
            public ulong ScratchAccelerationStructureData;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_RAYTRACING_ACCELERATION_STRUCTURE_PREBUILD_INFO
        {
            public ulong ResultDataMaxSizeInBytes;
            public ulong ScratchDataSizeInBytes;
            public ulong UpdateScratchDataSizeInBytes;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct D3D12_RAYTRACING_INSTANCE_DESC
        {
            public fixed float Transform[12];
            public uint InstanceIDAndMask;
            public uint ContributionAndFlags;
            public ulong AccelerationStructure;
        }

        [StructLayout(LayoutKind.Sequential)]
        public struct DxcBuffer
        {
            public IntPtr Ptr;
            public UIntPtr Size;
            public uint Encoding;
        }

        private static T GetVtbl<T>(IntPtr obj, int index) where T : class
        {
            IntPtr vtbl = *(IntPtr*)obj;
            IntPtr fn = *((IntPtr*)vtbl + index);
            return Marshal.GetDelegateForFunctionPointer(fn, typeof(T)) as T;
        }

        public static void Check(int hr, string context)
        {
            if (hr < 0)
                throw new InvalidOperationException(string.Format("{0} failed with HRESULT 0x{1:X8}", context, hr));
        }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)]
        private delegate uint DRelease(IntPtr self);
        public static void Release(ref IntPtr ptr)
        {
            if (ptr != IntPtr.Zero)
            {
                GetVtbl<DRelease>(ptr, 2)(ptr);
                ptr = IntPtr.Zero;
            }
        }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateCommandQueue(IntPtr self, ref D3D12_COMMAND_QUEUE_DESC desc, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateCommandAllocator(IntPtr self, int type, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateComputePSO(IntPtr self, ref D3D12_COMPUTE_PIPELINE_STATE_DESC desc, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateCommandList(IntPtr self, uint nodeMask, int type, IntPtr alloc, IntPtr initState, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCheckFeatureSupport(IntPtr self, int feature, IntPtr data, uint size);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateDescriptorHeap(IntPtr self, ref D3D12_DESCRIPTOR_HEAP_DESC desc, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate uint DGetDescIncSize(IntPtr self, int type);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateRootSignature(IntPtr self, uint nodeMask, IntPtr blob, UIntPtr len, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DCreateSRV(IntPtr self, IntPtr res, IntPtr desc, ulong cpuHandle);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DCreateUAV(IntPtr self, IntPtr res, IntPtr counter, IntPtr desc, ulong cpuHandle);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateCommittedResource(IntPtr self, ref D3D12_HEAP_PROPERTIES heap, int heapFlags, ref D3D12_RESOURCE_DESC desc, int initState, IntPtr clearVal, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateFence(IntPtr self, ulong initVal, int flags, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DGetCopyableFootprints(IntPtr self, ref D3D12_RESOURCE_DESC desc, uint firstSub, uint numSub, ulong baseOff, out D3D12_PLACED_SUBRESOURCE_FOOTPRINT layouts, out uint numRows, out ulong rowSize, out ulong totalBytes);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateQueryHeap(IntPtr self, ref D3D12_QUERY_HEAP_DESC desc, ref Guid riid, out IntPtr pp);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DGetRTPrebuildInfo(IntPtr self, ref D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS desc, out D3D12_RAYTRACING_ACCELERATION_STRUCTURE_PREBUILD_INFO info);

        public static IntPtr CreateCommandQueue(IntPtr dev, int type)
        {
            D3D12_COMMAND_QUEUE_DESC d = new D3D12_COMMAND_QUEUE_DESC { Type = type };
            Guid iid = IID_ID3D12CommandQueue;
            IntPtr p;
            Check(GetVtbl<DCreateCommandQueue>(dev, 8)(dev, ref d, ref iid, out p), "CreateCommandQueue");
            return p;
        }
        public static IntPtr CreateCommandAllocator(IntPtr dev, int type)
        {
            Guid iid = IID_ID3D12CommandAllocator;
            IntPtr p;
            Check(GetVtbl<DCreateCommandAllocator>(dev, 9)(dev, type, ref iid, out p), "CreateCommandAllocator");
            return p;
        }
        public static IntPtr CreateComputePSO(IntPtr dev, IntPtr rootSig, IntPtr bytecode, UIntPtr len)
        {
            D3D12_COMPUTE_PIPELINE_STATE_DESC d = new D3D12_COMPUTE_PIPELINE_STATE_DESC();
            d.pRootSignature = rootSig;
            d.CS = new D3D12_SHADER_BYTECODE { pShaderBytecode = bytecode, BytecodeLength = len };
            Guid iid = IID_ID3D12PipelineState;
            IntPtr p;
            Check(GetVtbl<DCreateComputePSO>(dev, 11)(dev, ref d, ref iid, out p), "CreateComputePipelineState");
            return p;
        }
        public static IntPtr CreateCommandList(IntPtr dev, int type, IntPtr alloc)
        {
            Guid iid = IID_ID3D12GraphicsCommandList4;
            IntPtr p;
            Check(GetVtbl<DCreateCommandList>(dev, 12)(dev, 0, type, alloc, IntPtr.Zero, ref iid, out p), "CreateCommandList");
            return p;
        }
        public static D3D12_FEATURE_DATA_D3D12_OPTIONS5 CheckOptions5(IntPtr dev)
        {
            D3D12_FEATURE_DATA_D3D12_OPTIONS5 d = new D3D12_FEATURE_DATA_D3D12_OPTIONS5();
            Check(GetVtbl<DCheckFeatureSupport>(dev, 13)(dev, D3D12_FEATURE_D3D12_OPTIONS5, (IntPtr)(&d), (uint)sizeof(D3D12_FEATURE_DATA_D3D12_OPTIONS5)), "CheckFeatureSupport(OPTIONS5)");
            return d;
        }
        public static IntPtr CreateDescriptorHeap(IntPtr dev, int type, uint count, bool shaderVisible)
        {
            D3D12_DESCRIPTOR_HEAP_DESC d = new D3D12_DESCRIPTOR_HEAP_DESC { Type = type, NumDescriptors = count, Flags = shaderVisible ? D3D12_DESCRIPTOR_HEAP_FLAG_SHADER_VISIBLE : 0 };
            Guid iid = IID_ID3D12DescriptorHeap;
            IntPtr p;
            Check(GetVtbl<DCreateDescriptorHeap>(dev, 14)(dev, ref d, ref iid, out p), "CreateDescriptorHeap");
            return p;
        }
        public static uint GetDescriptorIncSize(IntPtr dev, int type) { return GetVtbl<DGetDescIncSize>(dev, 15)(dev, type); }
        public static IntPtr CreateRootSignature(IntPtr dev, IntPtr blob, UIntPtr len)
        {
            Guid iid = IID_ID3D12RootSignature;
            IntPtr p;
            Check(GetVtbl<DCreateRootSignature>(dev, 16)(dev, 0, blob, len, ref iid, out p), "CreateRootSignature");
            return p;
        }
        public static void CreateSRV(IntPtr dev, IntPtr res, D3D12_SHADER_RESOURCE_VIEW_DESC* desc, ulong cpuHandle)
        {
            GetVtbl<DCreateSRV>(dev, 18)(dev, res, (IntPtr)desc, cpuHandle);
        }
        public static void CreateUAV(IntPtr dev, IntPtr res, D3D12_UNORDERED_ACCESS_VIEW_DESC* desc, ulong cpuHandle)
        {
            GetVtbl<DCreateUAV>(dev, 19)(dev, res, IntPtr.Zero, (IntPtr)desc, cpuHandle);
        }
        public static IntPtr CreateCommittedResource(IntPtr dev, int heapType, D3D12_RESOURCE_DESC desc, int initState)
        {
            D3D12_HEAP_PROPERTIES hp = D3D12_HEAP_PROPERTIES.For(heapType);
            Guid iid = IID_ID3D12Resource;
            IntPtr p;
            Check(GetVtbl<DCreateCommittedResource>(dev, 27)(dev, ref hp, 0, ref desc, initState, IntPtr.Zero, ref iid, out p), "CreateCommittedResource");
            return p;
        }
        public static IntPtr CreateFence(IntPtr dev, ulong val)
        {
            Guid iid = IID_ID3D12Fence;
            IntPtr p;
            Check(GetVtbl<DCreateFence>(dev, 36)(dev, val, 0, ref iid, out p), "CreateFence");
            return p;
        }
        public static void GetCopyableFootprints(IntPtr dev, ref D3D12_RESOURCE_DESC desc, out D3D12_PLACED_SUBRESOURCE_FOOTPRINT layout, out uint numRows, out ulong rowSize, out ulong totalBytes)
        {
            GetVtbl<DGetCopyableFootprints>(dev, 38)(dev, ref desc, 0, 1, 0, out layout, out numRows, out rowSize, out totalBytes);
        }
        public static IntPtr CreateQueryHeap(IntPtr dev, int type, uint count)
        {
            D3D12_QUERY_HEAP_DESC d = new D3D12_QUERY_HEAP_DESC { Type = type, Count = count };
            Guid iid = IID_ID3D12QueryHeap;
            IntPtr p;
            Check(GetVtbl<DCreateQueryHeap>(dev, 39)(dev, ref d, ref iid, out p), "CreateQueryHeap");
            return p;
        }
        public static D3D12_RAYTRACING_ACCELERATION_STRUCTURE_PREBUILD_INFO GetRTPrebuildInfo(IntPtr dev, ref D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_INPUTS inputs)
        {
            D3D12_RAYTRACING_ACCELERATION_STRUCTURE_PREBUILD_INFO info;
            GetVtbl<DGetRTPrebuildInfo>(dev, 63)(dev, ref inputs, out info);
            return info;
        }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DClose(IntPtr self);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DResetCmdList(IntPtr self, IntPtr alloc, IntPtr pso);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DDispatch(IntPtr self, uint x, uint y, uint z);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DCopyTextureRegion(IntPtr self, ref D3D12_TEXTURE_COPY_LOCATION dst, uint dx, uint dy, uint dz, ref D3D12_TEXTURE_COPY_LOCATION src, IntPtr box);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DCopyResource(IntPtr self, IntPtr dst, IntPtr src);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DSetPipelineState(IntPtr self, IntPtr pso);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DResourceBarrier(IntPtr self, uint num, D3D12_RESOURCE_BARRIER* barriers);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DSetDescriptorHeaps(IntPtr self, uint num, IntPtr* heaps);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DSetComputeRootSig(IntPtr self, IntPtr sig);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DSetComputeRootDescTable(IntPtr self, uint idx, ulong gpuHandle);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DSetComputeRoot32BitConstants(IntPtr self, uint idx, uint num, IntPtr data, uint offset);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DSetComputeRootView(IntPtr self, uint idx, ulong gpuAddr);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DQuery(IntPtr self, IntPtr heap, int type, uint idx);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DResolveQueryData(IntPtr self, IntPtr heap, int type, uint start, uint count, IntPtr dstBuf, ulong dstOff);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DBuildRTAS(IntPtr self, ref D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_DESC desc, uint numPost, IntPtr post);

        public static void Close(IntPtr cl) { Check(GetVtbl<DClose>(cl, 9)(cl), "CmdList.Close"); }
        public static void ResetCmdList(IntPtr cl, IntPtr alloc) { Check(GetVtbl<DResetCmdList>(cl, 10)(cl, alloc, IntPtr.Zero), "CmdList.Reset"); }
        public static void Dispatch(IntPtr cl, uint x, uint y, uint z) { GetVtbl<DDispatch>(cl, 14)(cl, x, y, z); }
        public static void CopyTextureRegion(IntPtr cl, ref D3D12_TEXTURE_COPY_LOCATION dst, ref D3D12_TEXTURE_COPY_LOCATION src) { GetVtbl<DCopyTextureRegion>(cl, 16)(cl, ref dst, 0, 0, 0, ref src, IntPtr.Zero); }
        public static void CopyResource(IntPtr cl, IntPtr dst, IntPtr src) { GetVtbl<DCopyResource>(cl, 17)(cl, dst, src); }
        public static void SetPipelineState(IntPtr cl, IntPtr pso) { GetVtbl<DSetPipelineState>(cl, 25)(cl, pso); }
        public static void ResourceBarrier(IntPtr cl, D3D12_RESOURCE_BARRIER b) { GetVtbl<DResourceBarrier>(cl, 26)(cl, 1, &b); }
        public static void ResourceBarriers(IntPtr cl, D3D12_RESOURCE_BARRIER[] bs)
        {
            fixed (D3D12_RESOURCE_BARRIER* p = bs) GetVtbl<DResourceBarrier>(cl, 26)(cl, (uint)bs.Length, p);
        }
        public static void SetDescriptorHeaps(IntPtr cl, IntPtr heap) { GetVtbl<DSetDescriptorHeaps>(cl, 28)(cl, 1, &heap); }
        public static void SetComputeRootSignature(IntPtr cl, IntPtr sig) { GetVtbl<DSetComputeRootSig>(cl, 29)(cl, sig); }
        public static void SetComputeRootDescriptorTable(IntPtr cl, uint idx, ulong gpuHandle) { GetVtbl<DSetComputeRootDescTable>(cl, 31)(cl, idx, gpuHandle); }
        public static void SetComputeRoot32BitConstants(IntPtr cl, uint idx, uint num32, void* data) { GetVtbl<DSetComputeRoot32BitConstants>(cl, 35)(cl, idx, num32, (IntPtr)data, 0); }
        public static void SetComputeRootCBV(IntPtr cl, uint idx, ulong gpuAddr) { GetVtbl<DSetComputeRootView>(cl, 37)(cl, idx, gpuAddr); }
        public static void SetComputeRootSRV(IntPtr cl, uint idx, ulong gpuAddr) { GetVtbl<DSetComputeRootView>(cl, 39)(cl, idx, gpuAddr); }
        public static void EndQuery(IntPtr cl, IntPtr heap, uint idx) { GetVtbl<DQuery>(cl, 53)(cl, heap, D3D12_QUERY_TYPE_TIMESTAMP, idx); }
        public static void ResolveQueryData(IntPtr cl, IntPtr heap, uint start, uint count, IntPtr dstBuf, ulong off) { GetVtbl<DResolveQueryData>(cl, 54)(cl, heap, D3D12_QUERY_TYPE_TIMESTAMP, start, count, dstBuf, off); }
        public static void BuildRTAS(IntPtr cl, ref D3D12_BUILD_RAYTRACING_ACCELERATION_STRUCTURE_DESC desc) { GetVtbl<DBuildRTAS>(cl, 72)(cl, ref desc, 0, IntPtr.Zero); }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DExecuteCmdLists(IntPtr self, uint count, IntPtr* lists);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DQueueSignal(IntPtr self, IntPtr fence, ulong val);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DGetTimestampFreq(IntPtr self, out ulong freq);
        public static void ExecuteCommandList(IntPtr q, IntPtr cl) { GetVtbl<DExecuteCmdLists>(q, 10)(q, 1, &cl); }
        public static void QueueSignal(IntPtr q, IntPtr fence, ulong val) { Check(GetVtbl<DQueueSignal>(q, 14)(q, fence, val), "Queue.Signal"); }
        public static ulong GetTimestampFrequency(IntPtr q) { ulong f; Check(GetVtbl<DGetTimestampFreq>(q, 16)(q, out f), "GetTimestampFrequency"); return f; }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DResetAlloc(IntPtr self);
        public static void ResetAllocator(IntPtr alloc) { Check(GetVtbl<DResetAlloc>(alloc, 8)(alloc), "Allocator.Reset"); }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DMap(IntPtr self, uint sub, IntPtr readRange, out IntPtr data);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate void DUnmap(IntPtr self, uint sub, IntPtr writtenRange);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate ulong DGetGPUVA(IntPtr self);
        public static IntPtr Map(IntPtr res) { IntPtr p; Check(GetVtbl<DMap>(res, 8)(res, 0, IntPtr.Zero, out p), "Resource.Map"); return p; }
        public static void Unmap(IntPtr res) { GetVtbl<DUnmap>(res, 9)(res, 0, IntPtr.Zero); }
        public static ulong GetGPUVirtualAddress(IntPtr res) { return GetVtbl<DGetGPUVA>(res, 11)(res); }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate IntPtr DGetHeapHandle(IntPtr self, out ulong retVal);
        public static ulong GetCPUDescriptorHandleForHeapStart(IntPtr heap) { ulong v; GetVtbl<DGetHeapHandle>(heap, 9)(heap, out v); return v; }
        public static ulong GetGPUDescriptorHandleForHeapStart(IntPtr heap) { ulong v; GetVtbl<DGetHeapHandle>(heap, 10)(heap, out v); return v; }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate ulong DFenceCompleted(IntPtr self);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DFenceSetEvent(IntPtr self, ulong val, IntPtr hEvent);
        public static ulong GetCompletedValue(IntPtr fence) { return GetVtbl<DFenceCompleted>(fence, 8)(fence); }
        public static void SetEventOnCompletion(IntPtr fence, ulong val, IntPtr hEvent) { Check(GetVtbl<DFenceSetEvent>(fence, 9)(fence, val, hEvent), "SetEventOnCompletion"); }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate IntPtr DBlobPtr(IntPtr self);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate UIntPtr DBlobSize(IntPtr self);
        public static IntPtr GetBlobPointer(IntPtr blob) { return GetVtbl<DBlobPtr>(blob, 3)(blob); }
        public static UIntPtr GetBlobSize(IntPtr blob) { return GetVtbl<DBlobSize>(blob, 4)(blob); }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DMakeWindowAssociation(IntPtr self, IntPtr hwnd, uint flags);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DCreateSwapChainForHwnd(IntPtr self, IntPtr deviceOrQueue, IntPtr hwnd, ref DXGI_SWAP_CHAIN_DESC1 desc, IntPtr fsDesc, IntPtr restrictOut, out IntPtr ppSwapChain);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DPresent(IntPtr self, uint syncInterval, uint flags);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DGetBuffer(IntPtr self, uint idx, ref Guid riid, out IntPtr ppSurface);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DResizeBuffers(IntPtr self, uint count, uint w, uint h, uint fmt, uint flags);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate uint DGetCurrentBackBufferIndex(IntPtr self);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)] private delegate int DQueryInterface(IntPtr self, ref Guid riid, out IntPtr pp);

        public static IntPtr CreateSwapChain(IntPtr queue, IntPtr hwnd, uint w, uint h, uint count)
        {
            Guid fiid = IID_IDXGIFactory4;
            IntPtr factory;
            Check(CreateDXGIFactory1(ref fiid, out factory), "CreateDXGIFactory1");
            try
            {
                GetVtbl<DMakeWindowAssociation>(factory, 8)(factory, hwnd, 0);
                DXGI_SWAP_CHAIN_DESC1 desc = new DXGI_SWAP_CHAIN_DESC1
                {
                    Width = w, Height = h,
                    Format = DXGI_FORMAT_R8G8B8A8_UNORM,
                    SampleCount = 1,
                    BufferUsage = 0x20,
                    BufferCount = count,
                    SwapEffect = 4,
                    AlphaMode = 0
                };
                IntPtr sc1;
                Check(GetVtbl<DCreateSwapChainForHwnd>(factory, 15)(factory, queue, hwnd, ref desc, IntPtr.Zero, IntPtr.Zero, out sc1), "CreateSwapChainForHwnd");
                Guid sc3iid = IID_IDXGISwapChain3;
                IntPtr sc3;
                Check(GetVtbl<DQueryInterface>(sc1, 0)(sc1, ref sc3iid, out sc3), "QueryInterface(IDXGISwapChain3)");
                Release(ref sc1);
                return sc3;
            }
            finally { Release(ref factory); }
        }
        public static IntPtr SwapChainGetBuffer(IntPtr sc, uint idx)
        {
            Guid iid = IID_ID3D12Resource;
            IntPtr res;
            Check(GetVtbl<DGetBuffer>(sc, 9)(sc, idx, ref iid, out res), "SwapChain.GetBuffer");
            return res;
        }
        public static uint SwapChainGetCurrentBackBufferIndex(IntPtr sc) { return GetVtbl<DGetCurrentBackBufferIndex>(sc, 36)(sc); }
        public static void SwapChainResize(IntPtr sc, uint count, uint w, uint h) { Check(GetVtbl<DResizeBuffers>(sc, 13)(sc, count, w, h, DXGI_FORMAT_R8G8B8A8_UNORM, 0), "SwapChain.ResizeBuffers"); }
        public static void SwapChainPresent(IntPtr sc, uint sync) { Check(GetVtbl<DPresent>(sc, 8)(sc, sync, 0), "SwapChain.Present"); }

        [UnmanagedFunctionPointer(CallingConvention.StdCall)]
        private delegate int DDxcCompile(IntPtr self, ref DxcBuffer src, IntPtr* args, uint argCount, IntPtr includeHandler, ref Guid riid, out IntPtr ppResult);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)]
        private delegate int DDxcGetStatus(IntPtr self, out int status);
        [UnmanagedFunctionPointer(CallingConvention.StdCall)]
        private delegate int DDxcGetOutput(IntPtr self, int kind, ref Guid riid, out IntPtr ppObj, out IntPtr ppName);

        public static byte[] CompileHLSL(string source, string entryPoint, string targetProfile)
        {
            Guid clsid = CLSID_DxcCompiler;
            Guid iidComp = IID_IDxcCompiler3;
            IntPtr compiler;
            Check(DxcCreateInstance(ref clsid, ref iidComp, out compiler), "DxcCreateInstance");
            IntPtr result = IntPtr.Zero;
            try
            {
                byte[] utf8 = System.Text.Encoding.UTF8.GetBytes(source);
                string[] argStrings = { "-E", entryPoint, "-T", targetProfile, "-O3", "-HV", "2021" };
                IntPtr[] argPtrs = new IntPtr[argStrings.Length];
                for (int i = 0; i < argStrings.Length; i++) argPtrs[i] = Marshal.StringToHGlobalUni(argStrings[i]);
                try
                {
                    fixed (byte* pSrc = utf8)
                    fixed (IntPtr* pArgs = argPtrs)
                    {
                        DxcBuffer buf = new DxcBuffer { Ptr = (IntPtr)pSrc, Size = (UIntPtr)(ulong)utf8.Length, Encoding = 65001 };
                        Guid iidRes = IID_IDxcResult;
                        Check(GetVtbl<DDxcCompile>(compiler, 3)(compiler, ref buf, pArgs, (uint)argPtrs.Length, IntPtr.Zero, ref iidRes, out result), "IDxcCompiler3.Compile");
                    }
                }
                finally
                {
                    for (int i = 0; i < argPtrs.Length; i++) Marshal.FreeHGlobal(argPtrs[i]);
                }

                int status;
                Check(GetVtbl<DDxcGetStatus>(result, 3)(result, out status), "IDxcResult.GetStatus");
                Guid iidErr = IID_IDxcBlobUtf8;
                IntPtr errBlob = IntPtr.Zero, errName = IntPtr.Zero;
                GetVtbl<DDxcGetOutput>(result, 7)(result, DXC_OUT_ERRORS, ref iidErr, out errBlob, out errName);
                Release(ref errName);
                string errMsg = "";
                if (errBlob != IntPtr.Zero)
                {
                    ulong sz = (ulong)GetBlobSize(errBlob);
                    if (sz > 1) errMsg = Marshal.PtrToStringAnsi(GetBlobPointer(errBlob), (int)sz - 1);
                    Release(ref errBlob);
                }
                if (status < 0)
                    throw new InvalidOperationException(string.Format("HLSL compile failed ({0} / {1}):\n{2}", entryPoint, targetProfile, errMsg));

                Guid iidObj = IID_IDxcBlob;
                IntPtr objBlob, objName;
                Check(GetVtbl<DDxcGetOutput>(result, 7)(result, DXC_OUT_OBJECT, ref iidObj, out objBlob, out objName), "IDxcResult.GetOutput(OBJECT)");
                Release(ref objName);
                try
                {
                    int len = (int)(ulong)GetBlobSize(objBlob);
                    byte[] dxil = new byte[len];
                    Marshal.Copy(GetBlobPointer(objBlob), dxil, 0, len);
                    return dxil;
                }
                finally { Release(ref objBlob); }
            }
            finally
            {
                Release(ref result);
                Release(ref compiler);
            }
        }
    }
}

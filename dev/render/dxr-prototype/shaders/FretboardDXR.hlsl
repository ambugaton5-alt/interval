// =============================================================================
// IntervalDXR — Opal-Canon Hardware DXR Ray-Traced Fretboard (DX12 + DXR Tier 1.1)
// Phase 3C Opal-Canon Reset:
//   1. Real Opal Cotton-Rag Stock (optics/fibre.bin) + Kubelka-Munk Wicking Ink (print.cjs)
//   2. Conservative BLAS Proxy + Exact Analytical SDF Sphere-Tracing (Zero Facets / Cracks)
//   3. Pure Matte Graphite/Graphite-Tint Ink Strings & Frets + Fine-Nib Motion (Zero Metallic Coils)
//   4. Exact Opal Upper-Left Studio Window + Dark Mullion & Overhead Strip Reflections (window.glsl / crown.cjs)
//   5. True Opal Sounding Illumination: face.glsl Translucent Shoulder + guide.glsl/optics/lens.bin
//      Foot Pools + Hardware DXR Blocker Shadows + Facing Neighbour Bevel Rim/Specular Scatter
//   6. Zero Rest Self-Emission + Fixed 4x RGSS Hardware AA + Progressive Full-HDR Accumulation
//   7. Exact Opal Optical PSF Lens Pyramid + printDensity Film Curve (film.glsl)
// =============================================================================

struct PieceGPU
{
    float4 posAndRad;      // x, y, zLift, radius
    float4 state;          // shapeKind (0=sq,1=circ,2=diam,3=hex), intensity, tiltX, tiltY
    float4 glaze;          // baseR, baseG, baseB, materialMode (0=glaze, 1=ivory, 2=split, 3=bisque)
    float4 secondAndGlyph; // secR, secG, secB, glyphIdx
    float4 splitAndLamp;   // splitAxis, lampR, lampG, lampB
    float4 extra;          // subGlyphIdx (<0 if none), kilnSeed, roleFlags, seatAmt (0..1)
};

cbuffer FrameCB : register(b0, space0)
{
    // Rows 0..6 (112 bytes)
    uint gWidth;
    uint gHeight;
    uint gFrameIdx;
    uint gAccumCount;

    float gBoardW;
    float gBoardH;
    float gTiltY;
    float gNight;

    float gCamCenterX;
    float gCamCenterY;
    float gCamZoom;
    float gAperture;

    float gStudyX;
    float gStudyY;
    float gStudySizeX;
    float gStudySizeY;

    uint gStudyOn;
    uint gPieceCount;
    uint gFlags;      // 1=Spectral, 2=VolSSS, 4=Caustics, 8=ProgressiveAccum, 16=MicroPaper, 32=HUD
    float gTime;

    uint gCausticW;
    uint gCausticH;
    uint gPassIdx;
    uint gPrintW;

    uint gPrintH;
    float gFps;
    float gGpuMs;
    uint gPreset;

    // Rows 7..15 (144 bytes -> 256 bytes total)
    float gStudyAimX;
    float gStudyAimY;
    uint gFretCount;
    uint gAnalyticalNeck;

    float gNeckLeft;
    float gNeckRight;
    float gNeckTop;
    float gNeckBot;

    float4 gStringY03;
    float4 gStringY47;
    float4 gStringGlow03;
    float4 gStringGlow47;
    float4 gCardLamp03;    // dynamic Jam/chart cards 0..3 luminous ink lamps
    float4 gCardLamp47;    // dynamic Jam/chart cards 4..7 luminous ink lamps
    float4 gNeckMeta;      // x=M3Y, y=JamStripBotY, z=activeCard, w=leftHanded

    // Rows 16..63 (768 bytes -> 1024 bytes exact = 4 x 256B D3D12 CBV alignment)
    float4 gStringWave[8];     // x=stopX, y=amp, z=phase, w=bendY (1..8 strings)
    float4 gFretX[6];          // 24 fret X positions
    float4 gStringLightCol[8]; // rgb=sounding spill tint, a=emitX
    float4 gStringOptical[8];  // x=spread, y=kick, z=shimmer, w=surge (Fine nib)
    float4 gStringNibExtra[8]; // x=front, y=load, z=a2, w=grainSeed (Fine nib)
    uint4 gMeta0;              // x=bloomW, y=bloomH, z=lightRig, w=stringCount (1..8)
    uint4 gMeta1;              // x=externalMode, y=cardCount, z=stringStyleMask, w=shortStrInfo
    float4 gCardRects[8];      // dynamic chart card world rects (x0, y0, x1, y1)
};

RaytracingAccelerationStructure gScene : register(t0, space0);
StructuredBuffer<PieceGPU> gPieces : register(t1, space0);
Texture2D<float4> gStudioProbe : register(t2, space0);
Texture2D<float> gGlyphSDF : register(t3, space0);
Texture2D<float4> gPrintInk : register(t4, space0);
Texture2D<float4> gCausticsMap : register(t5, space0);
Texture2D<float4> gLightingPrev : register(t6, space0);
Texture2D<float4> gGbufPrev : register(t7, space0);
Texture2D<float4> gReservoirPrev : register(t8, space0);
Texture2D<float4> gMomentsPrev : register(t9, space0);
Texture2D<float4> gLuminousMask : register(t10, space0);
Texture2D<float4> gBloomPingSRV : register(t11, space0);
Texture2D<float4> gBloomPongSRV : register(t12, space0);
Texture2D<float4> gFibreTex : register(t13, space0);
Texture2D<float4> gLensTex : register(t14, space0);

RWStructuredBuffer<uint> gCausticsAtomic : register(u0, space0);
RWTexture2D<float4> gCausticsOut : register(u1, space0);
RWTexture2D<float4> gLightingA : register(u2, space0);
RWTexture2D<float4> gAlbedoA : register(u3, space0);
RWTexture2D<float4> gGbufA : register(u4, space0);
RWTexture2D<float4> gReservoirA : register(u5, space0);
RWTexture2D<float4> gLightingB : register(u6, space0);
RWTexture2D<float4> gFinalOut : register(u7, space0);
RWTexture2D<float4> gMomentsA : register(u8, space0);
RWTexture2D<float4> gBloomTex : register(u9, space0);
RWTexture2D<float4> gBloomPingUAV : register(u10, space0);
RWTexture2D<float4> gBloomPongUAV : register(u11, space0);
RWTexture2D<float4> gReservoirB : register(u12, space0);

SamplerState gSamLinearClamp : register(s0, space0);
SamplerState gSamLinearWrapU : register(s1, space0);
SamplerState gSamLinearWrap : register(s2, space0);

static const float PI = 3.14159265359f;

// =============================================================================
// Packing Helpers, PCG & Low-Discrepancy R2 Sequence
// =============================================================================
float getFretX(uint f)
{
    uint idx = min(f, 23u);
    float4 v = gFretX[idx >> 2u];
    uint c = idx & 3u;
    if (c == 0u) return v.x;
    if (c == 1u) return v.y;
    if (c == 2u) return v.z;
    return v.w;
}

float getStringY(uint s)
{
    if (s < 4u)
    {
        if (s == 0u) return gStringY03.x;
        if (s == 1u) return gStringY03.y;
        if (s == 2u) return gStringY03.z;
        return gStringY03.w;
    }
    if (s == 4u) return gStringY47.x;
    if (s == 5u) return gStringY47.y;
    if (s == 6u) return gStringY47.z;
    return gStringY47.w;
}

float getCardLamp(int c)
{
    if (c < 4)
    {
        if (c == 0) return gCardLamp03.x;
        if (c == 1) return gCardLamp03.y;
        if (c == 2) return gCardLamp03.z;
        return gCardLamp03.w;
    }
    if (c == 4) return gCardLamp47.x;
    if (c == 5) return gCardLamp47.y;
    if (c == 6) return gCardLamp47.z;
    return gCardLamp47.w;
}

uint pcgHash(uint v)
{
    uint state = v * 747796405u + 2891336453u;
    uint word = ((state >> ((state >> 28u) + 4u)) ^ state) * 277803737u;
    return (word >> 22u) ^ word;
}

float rand01(inout uint seed)
{
    seed = pcgHash(seed);
    return float(seed & 0x00FFFFFFu) / 16777216.0f;
}

float2 rand02(inout uint seed)
{
    return float2(rand01(seed), rand01(seed));
}

float2 r2Sample(uint2 px, uint sampleIdx)
{
    uint h = pcgHash(px.x * 1973u + px.y * 9277u + 26699u);
    float2 shift = float2(float(h & 0xFFFFu), float(h >> 16u)) / 65536.0f;
    float n = float(sampleIdx + 1u);
    return frac(shift + n * float2(0.7548776662f, 0.5698402910f));
}

float luma(float3 c)
{
    return dot(c, float3(0.2126f, 0.7152f, 0.0722f));
}

// =============================================================================
// Procedural Value Noise & Subtle Kiln Glaze Micro-Variation
// =============================================================================
float hash21(float2 p)
{
    float3 p3 = frac(float3(p.xyx) * 0.1031f);
    p3 += dot(p3, p3.yzx + 33.33f);
    return frac((p3.x + p3.y) * p3.z);
}

float hash31(float3 p)
{
    p = frac(p * 0.1031f);
    p += dot(p, p.zyx + 31.32f);
    return frac((p.x + p.y) * p.z);
}

float vNoise(float2 p)
{
    float2 i = floor(p);
    float2 f = frac(p);
    f = f * f * (3.0f - 2.0f * f);
    return lerp(
        lerp(hash21(i), hash21(i + float2(1, 0)), f.x),
        lerp(hash21(i + float2(0, 1)), hash21(i + float2(1, 1)), f.x),
        f.y
    ) * 2.0f - 1.0f;
}

float vNoise3(float3 p)
{
    float3 i = floor(p);
    float3 f = frac(p);
    f = f * f * (3.0f - 2.0f * f);
    float n000 = hash31(i + float3(0, 0, 0));
    float n100 = hash31(i + float3(1, 0, 0));
    float n010 = hash31(i + float3(0, 1, 0));
    float n110 = hash31(i + float3(1, 1, 0));
    float n001 = hash31(i + float3(0, 0, 1));
    float n101 = hash31(i + float3(1, 0, 1));
    float n011 = hash31(i + float3(0, 1, 1));
    float n111 = hash31(i + float3(1, 1, 1));
    float nx00 = lerp(n000, n100, f.x);
    float nx10 = lerp(n010, n110, f.x);
    float nx01 = lerp(n001, n101, f.x);
    float nx11 = lerp(n011, n111, f.x);
    return lerp(lerp(nx00, nx10, f.y), lerp(nx01, nx11, f.y), f.z) * 2.0f - 1.0f;
}

float kilnMottle(float3 pLocal, float kilnSeed)
{
    float3 kp = pLocal * 3.5f + float3(kilnSeed * 19.3f, kilnSeed * 11.7f, kilnSeed * 7.1f);
    return 0.62f * vNoise3(kp) + 0.38f * vNoise3(kp * 2.35f + 4.3f);
}

// =============================================================================
// Exact Opal Porcelain Geometry SDF + Musical Typography Atlas
// =============================================================================
float clayEdge(float2 p, float kind)
{
    if (kind > 0.5f && kind < 1.5f) return length(p) - 1.0f; // Circle (1)
    float2 a = abs(p);
    if (kind > 2.5f) // Hexagon (3)
    {
        float rHex = 0.305f, apothem = 0.902f;
        a.x *= 0.911f;
        float2 side = float2(-0.8660254f, 0.5f);
        a -= 2.0f * min(dot(side, a), 0.0f) * side;
        float h = apothem - rHex;
        a -= float2(clamp(a.x, -0.57735027f * h, 0.57735027f * h), h);
        return length(a) * (a.y >= 0.0f ? 1.0f : -1.0f) - rHex;
    }
    bool root = (kind > 1.5f && kind < 2.5f); // Diamond (2)
    float outer = root ? 0.875f : 0.918f;
    float r = root ? 0.376f : 0.477f;
    if (root)
    {
        float tip = 1.41421356f * (outer - r) + r;
        float2 v = p * tip / float2(1.115f, 1.0f);
        a = abs(float2(v.x + v.y, v.x - v.y) * 0.70710678f);
    }
    float2 b = a - float2(outer - r, outer - r);
    float sd = length(max(b, 0.0f)) + min(max(b.x, b.y), 0.0f) - r;
    if (!root) sd = lerp(sd, length(p) - outer, 0.24f);
    return sd;
}

float porcelainGeomSDF(float3 p, float shapeKind, out float outEdge, out float outInset)
{
    outEdge = clayEdge(p.xy, shapeKind);
    outInset = -outEdge;
    float roll = smoothstep(-0.437f, 0.0f, outEdge);
    float toe = 1.0f - smoothstep(0.015f, 0.092f, p.z);
    float crown = 0.389f + 0.070f * (1.0f - dot(p.xy, p.xy)) - 0.044f * roll * roll;
    float r = lerp(0.069f, 0.137f, smoothstep(0.08f, 0.21f, p.z));
    float2 d = float2(outEdge + 0.024f * toe, max(p.z - crown, -p.z)) + r;
    return length(max(d, 0.0f)) + min(max(d.x, d.y), 0.0f) - r;
}

float3 porcelainGeomNormal(float3 p, float shapeKind)
{
    float e, ins;
    float2 h = float2(0.0020f, 0.0f);
    float gx = porcelainGeomSDF(p + h.xyy, shapeKind, e, ins) - porcelainGeomSDF(p - h.xyy, shapeKind, e, ins);
    float gy = porcelainGeomSDF(p + h.yxy, shapeKind, e, ins) - porcelainGeomSDF(p - h.yxy, shapeKind, e, ins);
    float gz = porcelainGeomSDF(p + h.yyx, shapeKind, e, ins) - porcelainGeomSDF(p - h.yyx, shapeKind, e, ins);
    return normalize(float3(gx, gy, gz));
}

float sampleGlyphSDF(float2 localXY, float glyphIdx)
{
    float2 cellUV = localXY / 1.52f + 0.5f;
    if (any(cellUV < 0.03f) || any(cellUV > 0.97f)) return -4.0f;
    uint gi = (uint)round(glyphIdx);
    float gx = float(gi % 8u);
    float gy = float(gi / 8u);
    float2 atlasUV = (float2(gx, gy) + cellUV) / 8.0f;
    return gGlyphSDF.SampleLevel(gSamLinearClamp, atlasUV, 0).r;
}

float evalPieceGlyphs(float2 pxy, float glyphIdx, float subGlyphIdx, float rad, float pixelWorld, bool reverseInlay, out float outSubWeight)
{
    outSubWeight = 0.0f;
    float pxOnTile = rad / max(pixelWorld, 1e-4f);
    float smallness = 1.0f - saturate((pxOnTile - 14.0f) / 42.0f);
    float optBias = reverseInlay ? 0.16f : 0.10f;

    if (subGlyphIdx < -0.5f)
    {
        return sampleGlyphSDF(pxy, glyphIdx) + optBias * smallness;
    }
    else
    {
        float2 pUpper = (pxy - float2(0.0f, -0.27f)) * 1.14f;
        float2 pLower = (pxy - float2(0.0f, +0.37f)) * 1.44f;
        float sdUp = sampleGlyphSDF(pUpper, glyphIdx) + optBias * smallness;
        float sdLo = sampleGlyphSDF(pLower, subGlyphIdx) + (optBias + 0.05f) * smallness;
        outSubWeight = (sdLo > sdUp) ? 1.0f : 0.0f;
        return max(sdUp, sdLo);
    }
}

void evalCrownInlay(float3 pLocal, float3 nGeom, float shapeKind, float glyphIdx, float subGlyphIdx, float rad, float pixelWorld, bool reverseInlay,
                    out float outCut, out float outWall, out float outInset, out float outSubW, out float outSdG, out float3 outN)
{
    float edge = clayEdge(pLocal.xy, shapeKind);
    outInset = max(0.0f, -edge);
    outCut = 0.0f;
    outWall = 0.0f;
    outSubW = 0.0f;
    outSdG = -4.0f;
    outN = nGeom;

    if (edge < -0.05f && pLocal.z > 0.20f)
    {
        outSdG = evalPieceGlyphs(pLocal.xy, glyphIdx, subGlyphIdx, rad, pixelWorld, reverseInlay, outSubW);
        float edgeW = clamp((pixelWorld / max(rad, 0.05f)) * 13.5f, 0.032f, 0.22f);
        outCut = smoothstep(-edgeW, edgeW, outSdG);
        outWall = (1.0f - smoothstep(0.002f, edgeW * 2.2f + 0.22f, abs(outSdG))) * smoothstep(0.20f, 0.30f, pLocal.z);

        // Engraved inlay rim bevel tilt (crown.cjs:106) catches subtle directional light on sunken letter walls
        if (outWall > 0.01f)
        {
            float swDummy;
            float eps = 0.012f;
            float gx = evalPieceGlyphs(pLocal.xy + float2(eps, 0), glyphIdx, subGlyphIdx, rad, pixelWorld, reverseInlay, swDummy) - outSdG;
            float gy = evalPieceGlyphs(pLocal.xy + float2(0, eps), glyphIdx, subGlyphIdx, rad, pixelWorld, reverseInlay, swDummy) - outSdG;
            float2 grad = normalize(float2(gx, gy) + 1e-5f);
            outN = normalize(nGeom - float3(grad * (0.28f * outWall * (1.0f - outCut * 0.6f)), 0.0f));
        }
    }
}

// =============================================================================
// Opal Cotton-Rag Paper (optics/fibre.bin) & Kubelka-Munk Ink (print.cjs + paper.glsl)
//   Pure Matte Ink Analytical Strings, Frets, Inlays & Fine-Nib Motion (ZERO 3D coils!)
// =============================================================================
float4 samplePrintInkAA(float2 sheetUV)
{
    if (gPrintW > gWidth + 128u || gPrintH > gHeight + 96u)
    {
        float2 px = float2(1.0f / float(max(gWidth, 1u)), 1.0f / float(max(gHeight, 1u))) * 0.42f;
        float4 c0 = gPrintInk.SampleLevel(gSamLinearClamp, sheetUV + px * float2( 0.35f,  0.12f), 0);
        float4 c1 = gPrintInk.SampleLevel(gSamLinearClamp, sheetUV + px * float2(-0.35f, -0.12f), 0);
        float4 c2 = gPrintInk.SampleLevel(gSamLinearClamp, sheetUV + px * float2(-0.12f,  0.35f), 0);
        float4 c3 = gPrintInk.SampleLevel(gSamLinearClamp, sheetUV + px * float2( 0.12f, -0.35f), 0);
        return (c0 + c1 + c2 + c3) * 0.25f;
    }
    return gPrintInk.SampleLevel(gSamLinearClamp, sheetUV, 0);
}

float3 stockColour()
{
    return gNight > 0.5f ? float3(0.037f, 0.031f, 0.026f) : float3(0.80f, 0.735f, 0.643f);
}

void sampleOpalPaperStock(float2 pxy, out float fibreH, out float3 paperN, out float3 stockAlbedo)
{
    float2 fibreUV = pxy * (86.0f * 2.4f / float2(512.0f, 256.0f));
    float4 fTex = gFibreTex.SampleLevel(gSamLinearWrap, fibreUV, 0);
    fibreH = fTex.a;

    float2 fStep = float2(1.0f / 512.0f, 1.0f / 256.0f);
    float fx = gFibreTex.SampleLevel(gSamLinearWrap, fibreUV + float2(fStep.x, 0), 0).a -
               gFibreTex.SampleLevel(gSamLinearWrap, fibreUV - float2(fStep.x, 0), 0).a;
    float fy = gFibreTex.SampleLevel(gSamLinearWrap, fibreUV + float2(0, fStep.y), 0).a -
               gFibreTex.SampleLevel(gSamLinearWrap, fibreUV - float2(0, fStep.y), 0).a;
    float nAmp = ((gFlags & 16u) != 0u) ? 1.22f : 0.30f;
    paperN = normalize(float3(-nAmp * fx, -nAmp * fy, 1.0f));

    if (gNight > 0.5f)
    {
        float tone = 0.90f + 0.30f * clamp((fibreH - 0.86f) * 4.5f, -0.45f, 0.45f);
        stockAlbedo = float3(0.052f, 0.044f, 0.036f) * tone;
    }
    else
    {
        // High-value natural warm cotton rag stock matching Opal Day paper (#e7e4df under exposure)
        float grainVar = 0.96f + 0.08f * clamp((fibreH - 0.93f) * 4.2f, -0.5f, 0.5f);
        stockAlbedo = fTex.rgb * fTex.rgb * 2.15f * float3(0.965f, 0.948f, 0.920f) * grainVar;
    }
}

float3 evalPrintInkAbsorption(float4 markPremul, float fibreH, float3 stock)
{
    if (markPremul.a < 0.0005f) return 1.0f;

    float relief = (fibreH - 0.94f) * 3.8f;
    float dry = smoothstep(0.09f, 0.49f, -relief);
    float lift = smoothstep(-0.28f, 0.44f, relief) * (1.0f - markPremul.a) * smoothstep(0.02f, 0.32f, markPremul.a) * 0.24f;
    float a = max(0.0f, markPremul.a * (1.0f - 0.063f * dry) - lift);
    if (a < 0.0005f) return 1.0f;

    float3 inkSRGB = clamp(markPremul.rgb / max(markPremul.a, 0.0005f), 0.001f, 1.0f);
    float3 dye = pow(inkSRGB, 2.2f);
    float tooth = clamp((fibreH - 0.94f) * 4.0f, -0.42f, 0.42f);
    float wick = 0.069f + 0.74f * tooth;
    float coverage = clamp(a + (0.21f * (1.0f - gNight) + wick) * a * (1.0f - a), 0.0f, 1.0f);

    float saturation = max(inkSRGB.r, max(inkSRGB.g, inkSRGB.b)) - min(inkSRGB.r, min(inkSRGB.g, inkSRGB.b));
    float3 density = -log(clamp(dye / max(stock, 0.002f), 0.002f, 24.0f));
    float bed = smoothstep(0.66f, 0.97f, a) * (0.026f + 0.038f * tooth) * lerp(1.0f, 0.38f, gNight);
    float pressure = 1.0f + tooth * 0.104f + bed + 0.046f * smoothstep(0.13f, 0.54f, saturation) * (1.0f - gNight);
    float3 solid = exp(-density * pressure);
    float3 scatter = lerp(1.0f, solid, coverage);
    float3 absorb = exp(-density * coverage * pressure);
    return lerp(scatter, absorb, 0.13f * (1.0f - gNight));
}

// Pure matte ink analytical neck (zero metallic wire, zero bronze coils, zero 3D string shadows!)
float4 evalAnalyticalNeckInk(float2 pxy, float fibreH, float reserveSuppress, float pixelWorld)
{
    if (gAnalyticalNeck == 0u) return 0.0f;
    uint strCount = max(1u, min(8u, gMeta0.w));
    float strStep = strCount > 1u ? max(0.1f, getStringY(1u) - getStringY(0u)) : 0.72f;
    float yTop = gNeckTop - strStep * 0.44f;
    float yBot = gNeckBot + strStep * 0.44f;
    bool leftH = (gNeckMeta.w > 0.5f);
    float dirSign = leftH ? -1.0f : 1.0f;

    if (pxy.x < gNeckLeft - 1.15f || pxy.x > gNeckRight + 1.15f || pxy.y < yTop - 0.15f || pxy.y > yBot + 0.15f)
        return 0.0f;

    float aa = max(pixelWorld * 0.70f, 0.0024f);
    // Display sRGB ink tones matching INK_CANON.md & MARKERS.md
    float3 inkGraphite = gNight > 0.5f ? float3(0.86f, 0.83f, 0.77f) : float3(0.145f, 0.133f, 0.122f);
    float3 inkWarmGrey = gNight > 0.5f ? float3(0.66f, 0.62f, 0.55f) : float3(0.400f, 0.376f, 0.333f);
    float3 inkInlayDot = gNight > 0.5f ? float3(0.56f, 0.53f, 0.47f) : float3(0.49f, 0.46f, 0.41f);
    float3 inkM3 = gNight > 0.5f ? float3(0.56f, 0.73f, 0.99f) : float3(0.149f, 0.306f, 0.580f);

    float4 premul = 0.0f;

    // 1. Solid subtle warm-grey dot inlays between lanes (3, 5, 7, 9, 12 double, 15, 17, 19, 21)
    static const uint dotFrets[9] = { 3u, 5u, 7u, 9u, 12u, 15u, 17u, 19u, 21u };
    float dotR = max(aa * 1.1f, strStep * 0.082f);
    [unroll]
    for (int di = 0; di < 9; di++)
    {
        uint df = dotFrets[di];
        if (df > gFretCount) break;
        float cx = 0.5f * (getFretX(df - 1u) + getFretX(df));
        if (abs(pxy.x - cx) < dotR + aa * 2.0f)
        {
            if (df == 12u)
            {
                float yA = lerp(getStringY(0u), getStringY(strCount - 1u), 0.25f);
                float yB = lerp(getStringY(0u), getStringY(strCount - 1u), 0.75f);
                float d = min(length(pxy - float2(cx, yA)), length(pxy - float2(cx, yB))) - dotR;
                float c = (1.0f - smoothstep(-aa, aa, d)) * (1.0f - reserveSuppress) * 0.78f;
                premul = float4(inkInlayDot * c, c);
            }
            else
            {
                float cy = 0.5f * (getStringY(0u) + getStringY(strCount - 1u));
                float d = length(pxy - float2(cx, cy)) - dotR;
                float c = (1.0f - smoothstep(-aa, aa, d)) * (1.0f - reserveSuppress) * 0.78f;
                premul = float4(inkInlayDot * c, c);
            }
        }
    }

    // 2. Crisp M3 dotted cobalt tuning seam
    float m3Y = gNeckMeta.x;
    if (m3Y > 0.0f && pxy.x >= gNeckLeft + 0.05f && pxy.x <= gNeckRight - 0.05f && abs(pxy.y - m3Y) < 0.04f)
    {
        float period = 0.30f;
        float lx = fmod(abs(pxy.x - gNeckLeft), period) - period * 0.5f;
        float dx = max(abs(lx) - 0.048f, 0.0f);
        float dy = abs(pxy.y - m3Y);
        float sd = length(float2(dx, dy)) - max(0.0085f, aa * 0.60f);
        float c = (1.0f - smoothstep(-aa, aa, sd)) * (1.0f - reserveSuppress) * 0.88f;
        premul = float4(inkM3 * c, c) + premul * (1.0f - c);
    }

    // 3. Double nut & clean lighter ink fret rules (INK_CANON.md §1: "A fret is a lighter cross-rule")
    if (pxy.y >= yTop && pxy.y <= yBot)
    {
        float f0 = getFretX(0u);
        float dNut = min(abs(pxy.x - f0), abs(pxy.x - (f0 - 0.040f * dirSign)));
        float nutHalf = max(0.0095f, aa * 0.72f);
        float nutC = (1.0f - smoothstep(nutHalf - aa, nutHalf + aa, dNut)) * 0.94f;
        premul = float4(inkGraphite * nutC, nutC) + premul * (1.0f - nutC);

        float fretHalf = max(0.0062f, aa * 0.52f);
        uint maxF = min(gFretCount, 23u);
        for (uint f = 1u; f <= maxF; f++)
        {
            float fx = getFretX(f);
            float df = abs(pxy.x - fx);
            if (f == 12u) df = min(df, abs(pxy.x - (fx - 0.034f * dirSign)));
            if (df < fretHalf + aa * 2.0f)
            {
                float c = (1.0f - smoothstep(fretHalf - aa, fretHalf + aa, df)) * (1.0f - reserveSuppress * 0.85f) * 0.72f;
                premul = float4(inkWarmGrey * c, c) + premul * (1.0f - c);
                break;
            }
        }
    }

    // 4. Straight, round-ended graduated-width matte ink strings + Fine-Nib inked motion ribbon
    float neckMinX = leftH ? (gNeckLeft - 0.06f) : (gNeckLeft - 0.34f);
    float neckMaxX = leftH ? (gNeckRight + 0.34f) : (gNeckRight + 0.06f);
    uint instKind = (gMeta1.z >> 8u) & 3u;
    uint shortStr = gMeta1.w & 0xFFu;
    uint shortFret = (gMeta1.w >> 8u) & 0xFFu;
    if (pxy.x >= neckMinX && pxy.x <= neckMaxX && reserveSuppress < 0.88f)
    {
        float resKeep = 1.0f - reserveSuppress;
        float bridgeX = leftH ? (gNeckLeft - 1.85f) : (gNeckRight + 1.85f);
        float nutX = getFretX(0u);
        float startCap = leftH ? (getFretX(0u) + 0.34f) : (getFretX(0u) - 0.34f);

        for (uint s = 0u; s < strCount; s++)
        {
            float sMinX = startCap;
            if (s == shortStr && shortFret > 0u)
                sMinX = getFretX(min(shortFret, gFretCount));

            if ((pxy.x - sMinX) * dirSign < -0.02f) continue;

            float baseY = getStringY(s);
            if (abs(pxy.y - baseY) > 0.45f) continue;

            float4 sw = gStringWave[s];     // x=stopX, y=amp, z=phase, w=bendY
            float4 opt = gStringOptical[s]; // x=spread, y=kick, z=shimmer, w=surge
            float4 nib = gStringNibExtra[s];// x=front, y=load, z=a2, w=grainSeed
            float stopX = sw.x;
            float bendY = sw.w;

            float bendDisp = 0.0f;
            if (abs(bendY) > 0.001f)
            {
                float anchorX = gStringLightCol[s].w;
                float alongFromNut = (pxy.x - nutX) * dirSign;
                float anchorFromNut = (anchorX - nutX) * dirSign;
                float endFromNut = (bridgeX - nutX) * dirSign;
                float tB = (alongFromNut <= anchorFromNut)
                    ? saturate(alongFromNut / max(0.3f, anchorFromNut))
                    : saturate((endFromNut - alongFromNut) / max(0.5f, endFromNut - anchorFromNut));
                bendDisp = bendY * sin(tB * PI * 0.5f);
            }

            float alongVib = (pxy.x - stopX) * dirSign;
            float vibSpan = max(0.8f, (bridgeX - stopX) * dirSign);
            bool onVib = (alongVib > 0.0f) && (opt.x > 0.003f || abs(opt.y) > 0.002f || nib.y > 0.01f);
            float u = saturate(alongVib / vibSpan);
            float envPin = smoothstep(0.0f, 0.045f, u);
            float crest = sin(PI * u);
            float ribbonDisp = onVib ? ((opt.y * crest + opt.x * 0.25f * sin(sw.z + PI * u) + nib.z * sin(2.0f * PI * u) * 0.35f) * envPin) : 0.0f;

            float curY = baseY + bendDisp + ribbonDisp;
            float gaugeFrac = float(s) / max(1.0f, float(strCount - 1u));
            float instScale = (instKind == 1u) ? 1.32f : ((instKind == 2u) ? 0.88f : 1.0f);
            float pressureW = onVib ? (1.0f + 0.32f * nib.y * crest * envPin) : 1.0f;
            float halfW = max(aa * 0.56f, (0.0072f + gaugeFrac * 0.0102f) * instScale * pressureW);

            float dy = abs(pxy.y - curY);
            if (dy < halfW + aa * 1.4f)
            {
                float c = (1.0f - smoothstep(halfW - aa * 0.7f, halfW + aa * 0.8f, dy)) * resKeep * 0.92f;
                // Subtle cotton-tooth ink break on fast moving string crest (FINE_NIB.md!)
                if (onVib && nib.y > 0.05f)
                {
                    float toothDissolve = smoothstep(-0.45f, 0.55f, (fibreH - 0.94f) * 3.5f);
                    c *= lerp(0.88f, 1.0f, toothDissolve);
                }
                premul = float4(inkGraphite * c, c) + premul * (1.0f - c);
            }
        }
    }

    return premul;
}

// =============================================================================
// Opal Studio Window + Dark Vertical Mullion & Gridded Ceiling Strip (window.glsl + crown.cjs)
// =============================================================================
float3 windowCentre()
{
    float dp = 13.0f / 15.0f;
    if (gNight > 0.5f)
        return float3(gBoardW * (0.5f + 0.26f * (-1.0f)), gBoardH * 0.16f, max(gBoardW, gBoardH) * 0.75f * dp);
    return float3(gBoardW * 0.5f, gBoardH * 0.5f, 0.0f) + float3(-0.69225f, -0.85486f, 1.0f) * 180.0f;
}

float3 opalStudioWindowRadianceFiltered(float3 dir, float rough)
{
    float keySide = -1.0f;
    if (gNight > 0.5f)
    {
        // Off-axis upper-left reading lamp cone with roughness-filtered falloff (zero specular fireflies!)
        float3 lampAxis = normalize(float3(-0.62f, -0.58f, 0.85f));
        float3 rt = normalize(cross(float3(0, 1, 0), lampAxis));
        float3 up = cross(lampAxis, rt);
        float c = dot(dir, lampAxis);
        if (c > 0.65f)
        {
            float blur = max(0.012f, rough * 2.2f);
            float cone = 0.24f + blur;
            float areaGain = (0.24f * 0.24f) / (cone * cone);
            float2 uvD = float2(dot(dir, rt), dot(dir, up)) / (c * cone);
            float r = length(uvD);
            if (r < 1.0f)
                return smoothstep(1.0f, max(0.16f, 0.36f - blur), r) * float3(8.5f, 6.8f, 4.6f) * areaGain;
        }
        return 0.0f;
    }

    // window.glsl daylight softbox plane + vertical opaque mullion filtered by roughness (crisp mirror shoulder, quiet satin crown!)
    float3 axis = normalize(float3(-0.56f, -0.68f, 1.0f));
    float toward = dot(dir, axis);
    if (toward > 0.2f)
    {
        float3 rt = normalize(cross(float3(0, 1, 0), axis));
        float3 up = cross(axis, rt);
        float2 raw = float2(dot(dir, rt), dot(dir, up)) / max(toward, 0.01f);
        float blur = max(0.010f, rough * 2.4f);
        float2 winHalf = float2(0.245f + blur, 0.155f + blur);
        float2 winUV = raw / winHalf;
        float slope = raw.x;
        float edgeSoft = smoothstep(1.0f, max(0.65f, 0.90f - blur * 2.2f), max(abs(winUV.x), abs(winUV.y)));
        float mBlur = 0.007f + blur * 0.70f;
        float mullion = smoothstep(0.014f, 0.014f + mBlur, abs(slope + 0.050f));
        float areaGain = (0.245f * 0.155f) / (winHalf.x * winHalf.y);
        if (edgeSoft > 0.001f)
            return edgeSoft * lerp(0.0f, 1.0f, mullion) * float3(26.0f, 26.8f, 27.6f) * areaGain;
    }

    // crown.cjs gridded strip above horizon for broad crown highlights
    float3 hor = normalize(float3(keySide, -0.89f, 0.93f));
    float hDot = dot(dir, hor);
    if (hDot > 0.70f)
    {
        float3 tanG = normalize(cross(hor, float3(0, 0, 1)));
        float2 glass = float2(dot(dir, tanG), dot(dir, cross(tanG, hor)));
        float gBlur = max(0.010f, rough * 1.8f);
        float gxHalf = 0.44f + gBlur;
        float gyHalf = 0.114f + gBlur;
        float pane = (1.0f - smoothstep(gxHalf - 0.025f, gxHalf + 0.025f, abs(glass.x))) *
                     (1.0f - smoothstep(gyHalf - 0.018f, gyHalf + 0.018f, abs(glass.y)));
        pane *= 0.12f + 0.88f * smoothstep(0.012f, 0.022f + gBlur * 0.5f, abs(glass.x - 0.19f));
        pane *= 0.23f + 0.77f * smoothstep(0.012f, 0.022f + gBlur * 0.5f, abs(glass.x + 0.17f));
        float areaGain = (0.44f * 0.114f) / (gxHalf * gyHalf);
        if (pane > 0.005f) return pane * float3(16.5f, 16.2f, 15.6f) * areaGain;
    }
    return 0.0f;
}

float3 studioEnvFiltered(float3 dir, float rough)
{
    float keySide = -1.0f;
    float2 uv = float2(atan2(dir.y, -keySide * dir.x) / (2.0f * PI) + 0.48f, acos(clamp(dir.z, -1.0f, 1.0f)) / PI);
    float3 hdr = gStudioProbe.SampleLevel(gSamLinearWrapU, uv, 0).rgb;
    float3 probe = min(hdr, 2.8f) * float3(0.55f, 0.58f, 0.64f) + float3(0.04f, 0.045f, 0.052f);
    float3 env = probe * lerp(float3(1.0f, 1.0f, 1.0f), float3(0.28f, 0.36f, 0.52f), gNight);
    if (gNight > 0.5f) env += 0.22f * float3(0.54f, 0.423f, 0.325f);
    return env + opalStudioWindowRadianceFiltered(dir, rough);
}

float studyApertureMask(float2 pxy)
{
    uint lightRig = gMeta0.z;
    float rigExpand = (lightRig != 0u) ? 1.38f : 1.0f;
    float2 rel = pxy - float2(gStudyX, gStudyY);
    float2 aim = normalize(float2(gStudyAimX, gStudyAimY) + float2(1e-5f, 0.0f));
    float2 perp = float2(-aim.y, aim.x);
    float2 d = float2(dot(rel, aim), dot(rel, perp)) / float2(max(gStudySizeX * rigExpand, 0.5f), max(gStudySizeY * rigExpand, 0.5f));
    float r2 = dot(d, d);
    if (gMeta1.x != 0u)
    {
        float win = 1.0f - smoothstep(0.72f, 1.52f, sqrt(r2));
        return win * (0.94f + 0.08f * exp(-1.1f * r2));
    }
    float core = exp(-0.96f * r2) * (1.0f + 0.18f * exp(-2.4f * r2));
    float lensEdge = 1.0f - smoothstep(1.22f, 2.45f, sqrt(r2));
    return core * lensEdge;
}

// =============================================================================
// Frontier OpenPBR 1.0 Surface BRDFs & Bounded VNDF Sampling
// =============================================================================
float evalEONDirectionalG(float mu)
{
    static const float c1 = 0.5f - 2.0f / (3.0f * PI);
    float mu2 = mu * mu;
    float mu3 = mu2 * mu;
    float mu4 = mu2 * mu2;
    return max(0.0f, c1 - (0.0571085f * mu + 0.4918819f * mu2 - 0.3321814f * mu3 + 0.0714430f * mu4));
}

float3 evalEONDiffuse(float3 n, float3 V, float3 L, float3 albedo, float rough)
{
    float muI = max(0.0f, dot(n, L));
    float muO = max(0.0f, dot(n, V));
    if (muI <= 0.0f) return 0.0f;

    float r = saturate(rough);
    static const float c1 = 0.5f - 2.0f / (3.0f * PI);
    static const float c2 = 2.0f / 3.0f - 28.0f / (15.0f * PI);
    float AF = 1.0f / (1.0f + c1 * r);

    float s = dot(L, V) - muI * muO;
    float t = (s > 0.0f) ? (s / max(max(muI, muO), 1e-4f)) : s;
    float3 fSS = (albedo / PI) * AF * max(0.0f, 1.0f + r * t);

    float Ei = saturate(AF * (1.0f + r * evalEONDirectionalG(muI)));
    float Eo = saturate(AF * (1.0f + r * evalEONDirectionalG(muO)));
    float Eavg = saturate(AF * (1.0f + c2 * r));
    float3 rhoMS = (albedo * albedo * Eavg) / max(1.0f - albedo * (1.0f - Eavg), 1e-3f);
    float3 fMS = (rhoMS / PI) * ((1.0f - Eo) * (1.0f - Ei)) / max(1.0f - Eavg, 1e-3f);
    return fSS + fMS;
}

float3 sampleBoundedVNDF(float3 V, float3 n, float3 tx, float3 ty, float alpha, float2 u)
{
    float a = clamp(alpha, 0.008f, 0.99f);
    float3 Vl = float3(dot(V, tx), dot(V, ty), max(1e-4f, dot(V, n)));
    float3 Vh = normalize(float3(a * Vl.x, a * Vl.y, Vl.z));

    float phi = 2.0f * PI * u.x;
    float s = 1.0f + length(Vl.xy);
    float a2 = a * a, s2 = s * s;
    float k = (1.0f - a2) * s2 / max(s2 + a2 * Vl.z * Vl.z, 1e-5f);
    float b = k * Vh.z;
    float z = (1.0f - u.y) * (1.0f + b) - b;
    float sinT = sqrt(saturate(1.0f - z * z));
    float3 c = float3(sinT * cos(phi), sinT * sin(phi), z);

    float3 Hh = c + Vh;
    float3 Hl = normalize(float3(a * Hh.x, a * Hh.y, max(1e-4f, Hh.z)));
    return normalize(tx * Hl.x + ty * Hl.y + n * Hl.z);
}

float3 evalPorcelainDiffuse(float3 n, float3 V, float3 L, float3 albedo, float rough, float coat)
{
    float nl = max(0.0f, dot(n, L));
    if (nl <= 0.0f) return 0.0f;
    float nv = max(0.001f, dot(n, V));

    float3 brdf;
    if (coat < 0.012f)
    {
        brdf = evalEONDiffuse(n, V, L, albedo, max(rough, 0.72f));
    }
    else
    {
        float Fi = coat + (1.0f - coat) * pow(1.0f - nl, 5.0f);
        float Fo = coat + (1.0f - coat) * pow(1.0f - nv, 5.0f);
        float Kr = 0.56f * saturate(coat / 0.044f);
        float3 coatDark = (1.0f - Kr) / max(1.0f - Kr * albedo, 0.14f);
        float3 effAlbedo = albedo * lerp(1.0f, coatDark, 0.48f) * (1.0f - 0.5f * Fi) * (1.0f - 0.5f * Fo);
        brdf = effAlbedo / PI;
    }
    return brdf * nl;
}

float3 evalPorcelainBRDF(float3 n, float3 V, float3 L, float3 albedo, float rough, float coat)
{
    float nl = max(0.0f, dot(n, L));
    if (nl <= 0.0f) return 0.0f;
    float nv = max(0.001f, dot(n, V));

    float3 brdf = evalPorcelainDiffuse(n, V, L, albedo, rough, coat);

    if (coat > 0.0f)
    {
        float3 H = normalize(V + L);
        float nh = max(0.0f, dot(n, H));
        float vh = max(0.0f, dot(V, H));
        float F = coat + (1.0f - coat) * pow(1.0f - vh, 5.0f);
        float a2 = max(0.00025f, rough * rough);
        float f = 1.0f + nh * nh * (a2 - 1.0f);
        float D = a2 / (PI * f * f);
        float G = 0.5f / (nl * sqrt(a2 + (1.0f - a2) * nv * nv) + nv * sqrt(a2 + (1.0f - a2) * nl * nl));
        brdf += D * G * F * nl;
    }
    return brdf;
}

float3 evalCottonPaperBRDF(float3 n, float3 V, float3 L, float3 albedo, float inkCov)
{
    float nl = max(0.0f, dot(n, L));
    if (nl <= 0.0f) return 0.0f;
    float paperRough = lerp(0.76f, 0.56f, saturate(inkCov * 0.7f));
    return evalEONDiffuse(n, V, L, albedo, paperRough) * nl;
}

// =============================================================================
// Hardware DXR Bounding-Hull Intersector + Exact Analytical SDF Sphere Tracer
// =============================================================================
struct HitInfo
{
    bool hitPiece;
    bool hitPaper;
    int pieceIdx;
    float t;
    float3 pos;
    float3 norm;
    float3 localP;
    float cut;
    float wall;
    float inset;
    float subWeight;
    float sdGlyph;
};

void pieceLocalVectors(PieceGPU pc, float3 ro, float3 rd, out float3 roL, out float3 rdL, out float3 r0, out float3 r1, out float3 r2)
{
    float rad = max(pc.posAndRad.w, 0.02f);
    float cx = cos(pc.state.z), sx = sin(pc.state.z);
    float cy = cos(pc.state.w), sy = sin(pc.state.w);
    r0 = float3(cx, sx * sy, sx * cy);
    r1 = float3(0.0f, cy, -sy);
    r2 = float3(-sx, cx * sy, cx * cy);
    float3 dp = (ro - pc.posAndRad.xyz) / rad;
    roL = r0 * dp.x + r1 * dp.y + r2 * dp.z;
    rdL = (r0 * rd.x + r1 * rd.y + r2 * rd.z) / rad;
}

bool intersectExactPiece(int pieceIdx, float3 ro, float3 rd, float tMinSearch, float tHull,
                         out float outT, out float3 outPLocal, out float3 outNWorld, out float outEdge, out float outInset)
{
    PieceGPU pc = gPieces[pieceIdx];
    float rad = max(pc.posAndRad.w, 0.02f);
    float3 roL, rdL, r0, r1, r2;
    pieceLocalVectors(pc, ro, rd, roL, rdL, r0, r1, r2);

    // If ray originates inside the inflated 1.04x bounding hull (e.g. shadow ray tight at a stone's foot),
    // RayQuery hits the far exit face! Start sphere-tracing at tMinSearch so the true stone foot always shadows!
    bool startsInsideHull = (dot(roL.xy, roL.xy) < 1.38f && roL.z > -0.18f && roL.z < 0.78f);
    float tCur = startsInsideHull ? max(0.0008f, tMinSearch) : max(0.001f, tHull - 0.03f * rad);
    float tMax = startsInsideHull ? max(tHull + 0.05f * rad, tCur + 2.4f * rad) : (tHull + 2.6f * rad);
    outEdge = 0.0f;
    outInset = 0.0f;

    [loop]
    for (int st = 0; st < 24; st++)
    {
        float3 pL = roL + rdL * tCur;
        float sd = porcelainGeomSDF(pL, pc.state.x, outEdge, outInset);
        if (sd < 0.00035f)
        {
            outT = tCur;
            outPLocal = pL;
            float3 nL = porcelainGeomNormal(pL, pc.state.x);
            outNWorld = normalize(float3(dot(r0, nL), dot(r1, nL), dot(r2, nL)));
            return true;
        }
        tCur += sd * rad * 0.92f;
        if (tCur > tMax) break;
    }
    outT = tHull;
    outPLocal = 0.0f;
    outNWorld = float3(0, 0, 1);
    return false;
}

HitInfo traceSceneRay(float3 ro, float3 rd, float maxT, float pixelWorld)
{
    HitInfo h;
    h.hitPiece = false;
    h.hitPaper = false;
    h.pieceIdx = -1;
    h.t = maxT;
    h.pos = 0.0f;
    h.norm = float3(0, 0, 1);
    h.localP = 0.0f;
    h.cut = 0.0f;
    h.wall = 0.0f;
    h.inset = 0.0f;
    h.subWeight = 0.0f;
    h.sdGlyph = -4.0f;

    float tPaperMax = maxT;
    if (rd.z < -1e-5f)
    {
        float tp = -ro.z / rd.z;
        if (tp > 0.002f && tp < tPaperMax) tPaperMax = tp;
    }

    float tMin = 0.002f;
    [loop]
    for (int hop = 0; hop < 4; hop++)
    {
        if (tMin >= tPaperMax) break;
        RayDesc ray;
        ray.Origin = ro;
        ray.Direction = rd;
        ray.TMin = tMin;
        ray.TMax = tPaperMax;

        RayQuery<RAY_FLAG_FORCE_OPAQUE> q;
        q.TraceRayInline(gScene, RAY_FLAG_NONE, 0xFF, ray);
        q.Proceed();
        if (q.CommittedStatus() != COMMITTED_TRIANGLE_HIT) break;

        int pIdx = (int)q.CommittedInstanceID();
        float tHull = q.CommittedRayT();
        float exactT, eDum, insDum;
        float3 pLocal, nWorld;
        if (intersectExactPiece(pIdx, ro, rd, tMin, tHull, exactT, pLocal, nWorld, eDum, insDum) && exactT < tPaperMax)
        {
            PieceGPU pc = gPieces[pIdx];
            bool reverseInlay = (pc.glaze.w > 0.5f && pc.glaze.w < 1.5f) || (pc.glaze.w > 2.5f);
            float cx = cos(pc.state.z), sx = sin(pc.state.z);
            float cy = cos(pc.state.w), sy = sin(pc.state.w);
            float3 r0 = float3(cx, sx * sy, sx * cy);
            float3 r1 = float3(0.0f, cy, -sy);
            float3 r2 = float3(-sx, cx * sy, cx * cy);

            float3 nLocal = float3(dot(r0, nWorld), dot(r1, nWorld), dot(r2, nWorld));
            float3 nModLocal;
            evalCrownInlay(pLocal, nLocal, pc.state.x, pc.secondAndGlyph.w, pc.extra.x, pc.posAndRad.w, pixelWorld, reverseInlay,
                           h.cut, h.wall, h.inset, h.subWeight, h.sdGlyph, nModLocal);

            h.hitPiece = true;
            h.pieceIdx = pIdx;
            h.t = exactT;
            h.pos = ro + rd * exactT;
            h.localP = pLocal;
            h.norm = normalize(float3(dot(r0, nModLocal), dot(r1, nModLocal), dot(r2, nModLocal)));
            return h;
        }
        tMin = tHull + 0.025f;
    }

    if (rd.z < -1e-5f)
    {
        float tPlane = -ro.z / rd.z;
        if (tPlane > 0.002f && tPlane <= maxT)
        {
            float3 pPlane = ro + rd * tPlane;
            if (pPlane.x >= -1.2f && pPlane.x <= gBoardW + 1.2f && pPlane.y >= -1.2f && pPlane.y <= gBoardH + 1.2f)
            {
                h.hitPiece = false;
                h.hitPaper = true;
                h.pieceIdx = -1;
                h.t = tPlane;
                h.pos = pPlane;
            }
        }
    }
    return h;
}

bool traceShadowSDF(float3 ro, float3 rd, float maxT, int ignorePieceIdx)
{
    float tMin = 0.003f;
    [loop]
    for (int hop = 0; hop < 3; hop++)
    {
        if (tMin >= maxT) return false;
        RayDesc ray;
        ray.Origin = ro;
        ray.Direction = rd;
        ray.TMin = tMin;
        ray.TMax = maxT;
        RayQuery<RAY_FLAG_FORCE_OPAQUE> q;
        q.TraceRayInline(gScene, RAY_FLAG_NONE, 0xFF, ray);
        q.Proceed();
        if (q.CommittedStatus() != COMMITTED_TRIANGLE_HIT) return false;

        int pIdx = (int)q.CommittedInstanceID();
        float tHull = q.CommittedRayT();
        if (pIdx != ignorePieceIdx)
        {
            float exactT, eDum, insDum;
            float3 pL, nW;
            if (intersectExactPiece(pIdx, ro, rd, tMin, tHull, exactT, pL, nW, eDum, insDum) && exactT < maxT)
                return true;
        }
        tMin = tHull + 0.022f;
    }
    return false;
}

// =============================================================================
// Opal Optical Sounding Light (face.glsl Interior + guide.glsl + optics/lens.bin Foot + Neighbour Rim)
// =============================================================================
float3 evalPorcelainInteriorLight(PieceGPU pc, float3 localP, float3 rd, float3 n, float cut, float wall, float inset,
                                  float subW, float sdGlyph, float3 pigment, bool reverseInlay, bool isBisque)
{
    float intensity = pc.state.y;
    if (intensity <= 0.002f) return 0.0f;

    float power = exp2(lerp(1.85f, 1.55f, gNight)) * intensity * (0.80f + 0.20f * intensity);
    float3 lampTint = pc.splitAndLamp.yzw;

    if (isBisque)
    {
        float core = exp(-1.55f * dot(localP.xy, localP.xy));
        return pigment * lampTint * (0.35f + 0.45f * core) * intensity * (1.0f - 0.96f * cut) * lerp(0.55f, 0.95f, gNight);
    }

    if (pc.glaze.w > 1.5f && pc.glaze.w < 2.5f)
    {
        float cs = cos(pc.splitAndLamp.x), sn = sin(pc.splitAndLamp.x);
        float v = localP.x * cs + localP.y * sn;
        float blend = smoothstep(-0.14f, 0.14f, v);
        float3 dye1 = pow(max(pc.glaze.rgb, 0.02f), 2.2f);
        float3 dye2 = pow(max(pc.secondAndGlyph.rgb, 0.02f), 2.2f);
        pigment = lerp(dye1, dye2, blend);
        lampTint = lerp(lampTint, float3(0.45f, 1.0f, 0.88f), blend);
    }

    float3 refr = refract(rd, n, 1.0f / 1.52f);
    if (dot(refr, refr) < 0.01f) refr = -n;
    refr = normalize(refr);

    // face.glsl exact refracted opal-diffuser path through curved cap (clean centered champagne warmth on dark stones)
    float depth = max(0.035f, localP.z - 0.126f) / max(0.24f, -refr.z);
    float2 exitPoint = localP.xy + refr.xy * depth - float2(0.022f, 0.026f);
    float h2 = depth * depth, area = 0.475f * 0.475f;
    float b = dot(exitPoint, exitPoint) + h2 - area;
    float disk = 0.5f * (1.0f - b * rsqrt(b * b + 4.0f * area * h2));

    float peak = max(pigment.r, max(pigment.g, pigment.b));
    float3 filterRGB = max(0.002f, pigment / max(0.14f, peak));
    bool isObsidian = !reverseInlay && peak < 0.12f;
    if (isObsidian)
        filterRGB = float3(0.44f, 0.25f, 0.095f); // clean luminous honey-ivory hearth inside obsidian (never mud-brown!)
    else if (reverseInlay)
        filterRGB = max(0.002f, 0.81f * pow(filterRGB, 1.65f));
    else
        filterRGB = max(0.002f, 0.34f * filterRGB);

    float3 tau = -log(clamp(filterRGB, 0.002f, 0.99f));
    float radial = length(exitPoint);
    float run = max(0.0f, radial - 0.455f);
    float pathLen = length(float2(run, depth));
    float3 ballistic = exp(-tau * (0.50f + 1.45f * depth));
    float3 diff = exp(-tau * (0.67f + 1.26f * pathLen));
    float fill = exp(-1.54f * radial * radial);
    float3 body = max(0.0f, ballistic * (0.48f * disk) + diff * (0.72f * fill));

    float radius = length(localP.xy);
    if (reverseInlay)
    {
        // Night Ivory & porcelain alabaster: warm translucent shoulder, tempered central bed behind black letter so glyphs stay razor-crisp!
        float centralBed = lerp(0.42f, 1.38f, smoothstep(0.34f, 0.86f, radius));
        float glyphMask = smoothstep(-2.4f, 0.25f, sdGlyph);
        float ivorySeat = lerp(centralBed, 0.28f, glyphMask * 0.65f);
        body *= ivorySeat * float3(1.02f, 0.88f, 0.66f) * (1.0f - 0.98f * cut);
    }
    else
    {
        // Opaque ceramic counter bed keeps letter crisp while turned outer shoulder blooms like real backlit bone china!
        float centerSeat = 1.0f - smoothstep(0.32f, 0.62f, radius);
        float glyphNear = smoothstep(-2.4f, 0.25f, sdGlyph);
        float floorLight = lerp(0.11f, 0.042f, glyphNear) * lerp(0.28f, 1.0f, smoothstep(0.36f, 0.56f, radius));
        float shoulder = smoothstep(0.44f, 0.88f, radius);
        float viewCos = max(0.0f, dot(n, -rd));
        float crownGain = 1.15f + shoulder * (0.95f + 0.45f * (1.0f - viewCos));
        body *= lerp(crownGain, floorLight, max(centerSeat, 0.88f * glyphNear));
    }

    float escape = (0.38f + 0.62f * max(0.0f, dot(n, -rd))) * smoothstep(-0.015f, 0.22f, inset);
    body *= escape * (1.0f - 0.62f * wall);
    float inlayGain = exp(-0.21f * (depth - 0.31f));
    float clearPath = reverseInlay ? 0.0f : (1.65f + 0.65f * disk) * inlayGain * lerp(1.0f, 0.92f, subW) * (1.0f - 0.35f * wall);

    return lampTint * lerp(body, float3(clearPath, clearPath, clearPath), cut) * power * lerp(0.88f, 1.42f, gNight);
}

// Sample Snell-refracted caustic atlas (optics/lens.bin: 4 shapes x 12 lift rows = 640x1920)
float3 sampleLensFootCaustic(float shapeKind, float2 offsetXY, float liftNorm)
{
    float2 uvTile = 0.5f - offsetXY / 5.2f;
    if (any(uvTile < 0.01f) || any(uvTile > 0.99f)) return 0.0f;
    float col = (shapeKind > 0.5f && shapeKind < 1.5f) ? 0.0f :
                ((shapeKind < 0.5f) ? 1.0f : ((shapeKind < 2.5f) ? 2.0f : 3.0f));
    float row = clamp(liftNorm / 0.195f, 0.0f, 1.0f) * 11.0f;
    float r0 = floor(row);
    float r1 = min(11.0f, r0 + 1.0f);
    float2 u0 = (uvTile + float2(col, r0)) / float2(4.0f, 12.0f);
    float2 u1 = (uvTile + float2(col, r1)) / float2(4.0f, 12.0f);
    float3 a = gLensTex.SampleLevel(gSamLinearClamp, u0, 0).rgb;
    float3 b = gLensTex.SampleLevel(gSamLinearClamp, u1, 0).rgb;
    return lerp(a * a, b * b, frac(row));
}

float3 exitDyeForOffset(float3 baseDye, float3 secDye, float splitAxis, bool isSplit, float2 localDir)
{
    if (!isSplit) return baseDye;
    float s = localDir.x * cos(splitAxis) + localDir.y * sin(splitAxis);
    return lerp(baseDye, secDye, smoothstep(-0.22f, 0.22f, s));
}

// Direct Opal emitter contribution onto BOTH cotton rag paper (pool + blocker shadows) AND neighbouring porcelain bevels!
float3 evalActiveEmitterContribution(uint j, int receiverPieceIdx, float3 p, float3 n, float3 V, float3 receiverAlbedo,
                                     float rough, float coat, float hitInset, float hitSeat, float hitCut, bool isPaper, float inkCov)
{
    PieceGPU em = gPieces[j];
    float inten = em.state.y;
    if (inten <= 0.01f || em.glaze.w > 2.5f) return 0.0f;

    float rad = max(em.posAndRad.w, 0.02f);
    float2 offset = (p.xy - em.posAndRad.xy) / rad;
    float distXY = length(offset);
    if (distXY > 5.8f) return 0.0f;

    float3 emCol = pow(max(em.glaze.rgb, 0.06f), 1.85f);
    float3 emSec = pow(max(em.secondAndGlyph.rgb, 0.06f), 1.85f);
    bool isSplit = (em.glaze.w > 1.5f && em.glaze.w < 2.5f);
    float gain = inten * (0.80f + 0.20f * inten) * exp2(1.45f);
    float lift = max(0.0f, em.posAndRad.z) / rad;
    float emSeat = em.extra.w;
    float2 radialDir = (distXY > 1e-4f) ? (offset / distXY) : float2(1, 0);
    float3 dye = exitDyeForOffset(emCol, emSec, em.splitAndLamp.x, isSplit, radialDir) * em.splitAndLamp.yzw;

    if (isPaper)
    {
        float gap = max(0.0f, clayEdge(offset, em.state.x));
        if (gap > 3.6f) return 0.0f;

        // Hardware DXR blocker check so neighbouring pieces cast real crisp shadows into the glowing pool!
        float3 emWallPt = float3(em.posAndRad.xy + radialDir * (rad * max(0.15f, distXY - gap * 0.96f)),
                                 max(0.0f, em.posAndRad.z) + rad * 0.14f);
        float3 toWall = emWallPt - p;
        float wallDist = length(toWall);
        if (wallDist > 0.02f && traceShadowSDF(p + float3(0, 0, 0.005f), toWall / wallDist, wallDist - 0.025f, (int)j))
            return 0.0f;

        // guide.glsl baffled wall illumination + shape-faithful optics/lens.bin Snell caustic foot focus (matches UV convention 0.5 - offset/5.2!)
        float height = 0.086f + 0.07f * (1.0f - 0.25f * emSeat) + lift;
        float x = gap + 0.027f;
        float q = x * x + height * height;
        float belt = x * height / (q * sqrt(q)) * rsqrt(1.0f + 2.4f * q);
        float contact = smoothstep(0.028f, 0.185f + 0.024f * emSeat, gap + 0.57f * lift);

        float3 caustic = sampleLensFootCaustic(em.state.x, offset, lift);
        float3 milk = lerp(dye, luma(dye), 0.10f);
        float3 focus = lerp(dye, dye * dye, 0.30f) * caustic * (1.0f + 0.24f * emSeat);
        float3 wall = milk * (belt * 0.17f + 0.054f / (1.0f + gap * (3.0f + 6.0f * gap)));

        float3 pool = focus * lerp(2.25f, 4.35f, gNight) + wall * lerp(1.80f, 3.65f, gNight);
        return pool * gain * contact * receiverAlbedo * lerp(0.95f, 1.0f, 1.0f - inkCov * 0.25f);
    }
    else
    {
        // Facing neighbouring porcelain shoulder: convolved glossy specular arc + guide.glsl under-glaze rim return!
        float2 centerDir = normalize(em.posAndRad.xy - p.xy + 1e-5f);
        float2 exitOnEm = em.posAndRad.xy - centerDir * (rad * 0.92f);
        float3 emPt = float3(exitOnEm, max(0.0f, em.posAndRad.z) + rad * 0.15f);
        float3 toEm = emPt - p;
        float dEm = length(toEm);
        if (dEm < 0.02f) return 0.0f;
        float3 L = toEm / dEm;
        float nl = max(0.0f, dot(n, L));
        if (nl <= 0.0f) return 0.0f;

        if (traceShadowSDF(p + n * 0.008f, L, dEm - 0.03f, (int)j))
            return 0.0f;

        float arc = asin(min(1.0f, rad / max(dEm, rad * 1.05f)));
        float convRough = sqrt(rough * rough + 0.025f * arc * arc);
        float geom = (rad * rad * 0.82f) / max(dEm * dEm, 0.055f);
        float3 Le = dye * gain * geom * lerp(7.8f, 14.5f, gNight);
        float3 brdf = evalPorcelainBRDF(n, V, L, receiverAlbedo, max(0.028f, convRough), coat);

        // Under-glaze translucent rim return strictly on curved porcelain shoulder (letters stay quiet!)
        if (coat > 0.01f)
        {
            float inlet = smoothstep(0.0f, 0.45f, nl) * (1.0f - smoothstep(0.18f, 0.46f, hitInset)) * (1.0f - hitCut);
            float skin = exp(-3.4f * max(0.0f, hitInset)) * inlet;
            float3 retDye = lerp(0.16f + 0.55f * sqrt(max(receiverAlbedo, 0.005f)),
                                 0.12f + 1.15f * sqrt(max(receiverAlbedo, 0.005f)), hitSeat);
            brdf += (retDye * skin / PI) * nl * lerp(2.25f, 3.60f, gNight);
        }
        return brdf * Le;
    }
}

// =============================================================================
// Single-Sample Scene Radiance Evaluation (Exact Opal Physics)
// =============================================================================
float3 traceSampleRadiance(uint2 px, float2 uv, uint sampleIdx)
{
    float aspect = float(gWidth) / float(max(gHeight, 1u));
    float viewW = gBoardW / gCamZoom;
    float viewH = viewW / aspect;
    if (viewH < gBoardH / gCamZoom && gCamZoom <= 1.05f)
    {
        viewH = gBoardH / gCamZoom;
        viewW = viewH * aspect;
    }
    float pixelWorld = viewW / float(max(gWidth, 1u));

    float2 sheetCenter = float2(gBoardW * 0.5f + gCamCenterX, gBoardH * 0.5f + gCamCenterY);
    float2 sheetPos = sheetCenter + float2((uv.x - 0.5f) * viewW, (uv.y - 0.5f) * viewH);

    // Exact Opal camera (focusPt.z == 0.0 -> 1:1 mouse & sheet registration at z=0!)
    float focusDist = 1.85f * max(gBoardW, gBoardH) / sqrt(gCamZoom);
    float3 eye = float3(sheetCenter + float2(0.0f, gTiltY * focusDist), focusDist);
    float3 focusPt = float3(sheetPos, 0.0f);
    float3 camDir = normalize(focusPt - eye);

    if (gAperture > 0.0001f)
    {
        float2 uLens = r2Sample(px, gAccumCount * 4u + sampleIdx);
        float radL = gAperture * sqrt(uLens.x);
        float angL = 2.0f * PI * uLens.y;
        float3 right = normalize(cross(float3(0, 1, 0), camDir));
        float3 up = cross(camDir, right);
        eye += (right * cos(angL) + up * sin(angL)) * radL;
        camDir = normalize(focusPt - eye);
    }

    HitInfo hit = traceSceneRay(eye, camDir, 180.0f, pixelWorld);
    if (!hit.hitPiece && !hit.hitPaper)
        return gNight > 0.5f ? float3(0.015f, 0.013f, 0.011f) : float3(0.76f, 0.70f, 0.61f);

    float3 V = -camDir;
    float3 p = hit.pos;
    float3 n = hit.norm;
    bool isPaper = hit.hitPaper;

    float3 albedo = 0.0f;
    float3 emission = 0.0f;
    float rough = 0.05f;
    float coat = 0.044f;
    bool isBisque = false;
    bool isIvory = false;
    float inkCov = 0.0f;
    float hitInset = hit.inset;
    float hitSeat = 0.0f;

    if (isPaper)
    {
        float fibreH;
        float3 stockAlbedo;
        sampleOpalPaperStock(p.xy, fibreH, n, stockAlbedo);

        float2 sheetUV = p.xy / float2(gBoardW, gBoardH);
        bool inSheet = all(sheetUV >= 0.0f) && all(sheetUV <= 1.0f);
        float4 mark = inSheet ? samplePrintInkAA(sheetUV) : 0.0f;
        float4 lumMask = inSheet ? gLuminousMask.SampleLevel(gSamLinearClamp, sheetUV, 0) : 0.0f;

        float reserveSuppress = smoothstep(0.80f, 0.94f, lumMask.a);
        float4 neckPremul = evalAnalyticalNeckInk(p.xy, fibreH, reserveSuppress, pixelWorld);
        float4 totalInk = mark + neckPremul * (1.0f - mark.a);
        inkCov = totalInk.a;

        float3 inkResp = evalPrintInkAbsorption(totalInk, fibreH, stockAlbedo);
        albedo = stockAlbedo * inkResp;
        rough = 0.76f;
        coat = 0.0f;

        // Compact Jam chord card glowing ink (only when card lamp > 0)
        if (inSheet && lumMask.a > 0.04f && lumMask.a < 0.78f)
        {
            int cIdx = clamp((int)round(lumMask.a * 255.0f / 40.0f) - 1, 0, 3);
            float cLamp = getCardLamp(cIdx);
            if (cLamp > 0.01f)
            {
                float3 lumDye = pow(max(lumMask.rgb, 0.02f), 2.0f);
                float tooth = 0.90f + 0.22f * ((fibreH - 0.94f) * 3.8f);
                emission += lumDye * cLamp * tooth * lerp(1.15f, 1.55f, gNight);
            }
        }
        else if (inSheet && gNeckMeta.y > 0.1f && p.y < gNeckMeta.y)
        {
            float2 duv = float2(2.2f / float(max(gPrintW, 1u)), 2.2f / float(max(gPrintH, 1u)));
            float4 sAvg = 0.25f * (
                gLuminousMask.SampleLevel(gSamLinearClamp, sheetUV + float2(duv.x, 0), 0) +
                gLuminousMask.SampleLevel(gSamLinearClamp, sheetUV - float2(duv.x, 0), 0) +
                gLuminousMask.SampleLevel(gSamLinearClamp, sheetUV + float2(0, duv.y), 0) +
                gLuminousMask.SampleLevel(gSamLinearClamp, sheetUV - float2(0, duv.y), 0));
            if (sAvg.a > 0.04f && sAvg.a < 0.78f)
            {
                int cIdx = clamp((int)round(sAvg.a * 255.0f / 40.0f) - 1, 0, 3);
                float cLamp = getCardLamp(cIdx);
                if (cLamp > 0.01f)
                    emission += pow(max(sAvg.rgb, 0.01f), 2.0f) * cLamp * lerp(0.18f, 0.45f, gNight);
            }
        }
    }
    else
    {
        PieceGPU pc = gPieces[hit.pieceIdx];
        isIvory = (pc.glaze.w > 0.5f && pc.glaze.w < 1.5f);
        isBisque = (pc.glaze.w > 2.5f);
        hitSeat = pc.extra.w;
        bool reverseInlay = isIvory || isBisque;

        float3 glazeBase = pow(max(pc.glaze.rgb, 0.004f), 2.2f);
        if (pc.glaze.w > 1.5f && pc.glaze.w < 2.5f)
        {
            float v = hit.localP.x * cos(pc.splitAndLamp.x) + hit.localP.y * sin(pc.splitAndLamp.x);
            glazeBase = lerp(glazeBase, pow(max(pc.secondAndGlyph.rgb, 0.004f), 2.2f), smoothstep(-0.14f, 0.14f, v));
        }

        // Subtle physical kiln glaze variation + darkened turned rim pool (no faceted noise!)
        float kilnN = kilnMottle(hit.localP, pc.extra.y) * 0.055f;
        float skirtDark = lerp(0.84f, 1.0f, smoothstep(0.02f, 0.20f, hitInset));
        glazeBase *= (1.0f + kilnN) * skirtDark;

        // Engraved bevel rim shading strictly outside letter cut
        float rimBevel = 1.0f - 0.28f * hit.wall * (1.0f - hit.cut);

        // Resting inlaid letters have ZERO self-emission: pure matte white/ivory inlay on dark, matte charcoal on ivory!
        float3 inlayCol = reverseInlay ? float3(0.009f, 0.008f, 0.007f)
                                       : lerp(float3(0.92f, 0.90f, 0.85f), float3(0.86f, 0.83f, 0.77f), hit.subWeight);
        float3 bodyCol = isIvory ? glazeBase * lerp(0.92f, 0.90f, gNight) : glazeBase;
        albedo = lerp(bodyCol * rimBevel, inlayCol, hit.cut);

        if (isBisque)
        {
            rough = 0.82f;
            coat = 0.004f;
        }
        else
        {
            // crown.cjs: mirror glass on turned shoulder for crisp mullion window, soft satin over flat face, matte inside cut
            float opalW = lerp(0.012f, 0.140f, smoothstep(0.19f, 0.42f, hitInset));
            rough = max(0.003f, opalW / (2.0f * sqrt(5.0f)) + 0.012f * hit.wall);
            coat = 0.046f * (1.0f - hit.cut * 0.96f);
        }

        // True opal subsurface interior emission ONLY when piece is sounding (state.y > 0.002!)
        emission = evalPorcelainInteriorLight(pc, hit.localP, camDir, n, hit.cut, hit.wall, hitInset,
                                              hit.subWeight, hit.sdGlyph, glazeBase, reverseInlay, isBisque);
    }

    // -------------------------------------------------------------------------
    // Direct Upper-Left Studio Window / Night Lamp Illumination + Soft DXR Shadows
    // -------------------------------------------------------------------------
    float3 smoothN = isPaper ? float3(0.0f, 0.0f, 1.0f) : n;
    int selfPieceIdx = isPaper ? -1 : hit.pieceIdx;

    // 1. Hemispherical ambient room fill
    float3 ambIrr = gNight > 0.5f ? float3(0.15f, 0.135f, 0.12f) : float3(0.86f, 0.85f, 0.83f);
    if (!isPaper && isIvory && gNight > 0.5f) ambIrr *= 1.85f;
    float3 directLit = albedo * ambIrr / PI;

    // 2. Primary Upper-Left Studio Window (Day) / Focused Overhead Desk Lamp (Night)
    float studyMask = (gStudyOn != 0u) ? studyApertureMask(p.xy) : 1.0f;
    float outerDim = (gStudyOn != 0u) ? lerp((gNight > 0.5f ? 0.38f : 0.88f), 1.0f, studyMask) : 1.0f;
    float2 uWin = r2Sample(px, gAccumCount * 13u + sampleIdx * 7u);

    float3 keyDir;
    float3 keyCol;
    float shadowDist = 8.0f;
    if (gNight > 0.5f)
    {
        float3 lampPos = float3(gBoardW * 0.24f, gBoardH * 0.16f, max(gBoardW, gBoardH) * 0.72f);
        float3 rt = normalize(cross(float3(0, 1, 0), normalize(lampPos - p)));
        float3 up = cross(normalize(lampPos - p), rt);
        float ang = 2.0f * PI * uWin.x;
        float rD = 0.85f * sqrt(uWin.y);
        float3 samplePt = lampPos + (rt * cos(ang) + up * sin(ang)) * rD;
        float3 toL = samplePt - p;
        shadowDist = length(toL);
        keyDir = toL / max(shadowDist, 1e-4f);
        keyCol = float3(4.15f, 3.35f, 2.40f) * outerDim;
        if (!isPaper && isIvory) keyCol *= 1.75f;
    }
    else
    {
        float3 axis = normalize(float3(-0.56f, -0.68f, 1.0f));
        float3 rt = normalize(cross(float3(0, 1, 0), axis));
        float3 up = cross(axis, rt);
        float2 offset = (uWin - 0.5f) * 2.0f * float2(0.245f, 0.155f);
        keyDir = normalize(axis + rt * offset.x + up * offset.y);
        keyCol = float3(4.85f, 4.72f, 4.48f) * outerDim;
    }

    float visKey = 0.0f;
    if (dot(smoothN, keyDir) > 0.005f)
        visKey = traceShadowSDF(p + smoothN * (isPaper ? 0.004f : 0.009f), keyDir, shadowDist - 0.02f, selfPieceIdx) ? 0.0f : 1.0f;

    // 3. Soft Cool Fill (top-right opposing window fill)
    float3 fillDir = normalize(float3(0.68f, -0.34f, 0.65f));
    float3 fillCol = lerp(float3(0.62f, 0.68f, 0.78f), float3(0.18f, 0.22f, 0.34f), gNight) * outerDim;

    if (isPaper)
    {
        directLit += evalCottonPaperBRDF(n, V, keyDir, albedo, inkCov) * keyCol * visKey;
        directLit += evalCottonPaperBRDF(n, V, fillDir, albedo, inkCov) * fillCol;

        // Subtle grounded contact-foot AO hugging resting pieces (relaxes smoothly when emitting so light spills seamlessly!)
        float contactAO = 1.0f;
        uint checkCount = min(gPieceCount, 96u);
        for (uint pi = 0u; pi < checkCount; pi++)
        {
            PieceGPU pc = gPieces[pi];
            float rad = pc.posAndRad.w;
            float2 dXY = p.xy - pc.posAndRad.xy;
            if (dot(dXY, dXY) > rad * rad * 2.4f) continue;
            float gap = max(0.0f, clayEdge(dXY / rad, pc.state.x));
            float lift = max(0.0f, pc.posAndRad.z) / rad;
            float seat = pc.extra.w;
            float emitFill = 1.0f - 0.70f * saturate(pc.state.y);
            float crease = exp(-gap / lerp(0.095f, 0.055f, seat)) * (1.0f - smoothstep(0.02f, 0.24f, lift));
            contactAO *= lerp(1.0f, lerp(0.56f, 0.34f, seat), crease * 0.85f * emitFill);
        }
        directLit *= contactAO;
    }
    else
    {
        // Diffuse-only OpenPBR response for area window/fill (eliminates needle GGX fireflies; studio window handled cleanly below)
        directLit += evalPorcelainDiffuse(n, V, keyDir, albedo, rough, coat) * keyCol * visKey;
        directLit += evalPorcelainDiffuse(n, V, fillDir, albedo, rough, coat) * fillCol;
    }

    // 4. Firefly-Free Mirror + Softly-Guided Glossy Reflection (upper-left window + dark mullion + neighbours + cotton sheet!)
    float3 specRefl = 0.0f;
    if (!isPaper && coat > 0.005f)
    {
        float3 up = abs(n.z) < 0.99f ? float3(0, 0, 1) : float3(1, 0, 0);
        float3 tx = normalize(cross(up, n));
        float3 ty = cross(n, tx);
        float2 uSpec = r2Sample(px, gAccumCount * 19u + sampleIdx * 11u + 3u);
        float3 rMirror = reflect(-V, n);
        float3 Hspec = sampleBoundedVNDF(V, n, tx, ty, min(rough, 0.025f), uSpec);
        float3 sDir = normalize(lerp(rMirror, reflect(-V, Hspec), saturate(rough * 5.0f)));
        if (dot(sDir, n) > 0.001f)
        {
            float3 H = normalize(V + sDir);
            float vh = max(0.0f, dot(V, H));
            float F = coat + (1.0f - coat) * pow(1.0f - vh, 5.0f);
            HitInfo sHit = traceSceneRay(p + n * 0.009f, sDir, 45.0f, pixelWorld * 2.0f);
            if (!sHit.hitPiece && !sHit.hitPaper)
            {
                specRefl = studioEnvFiltered(rMirror, rough) * F * 1.08f;
            }
            else if (sHit.hitPiece)
            {
                PieceGPU sp = gPieces[sHit.pieceIdx];
                float3 sBase = pow(max(sp.glaze.rgb, 0.02f), 2.2f);
                float3 sEmit = sBase * sp.splitAndLamp.yzw * exp2(1.4f) * sp.state.y;
                specRefl = (sBase * 0.35f + sEmit) * F;
            }
            else if (sHit.hitPaper)
            {
                float rFibreH;
                float3 rN, rStock;
                sampleOpalPaperStock(sHit.pos.xy, rFibreH, rN, rStock);
                float2 rUV = sHit.pos.xy / float2(gBoardW, gBoardH);
                if (all(rUV >= 0.0f) && all(rUV <= 1.0f))
                {
                    float4 rInk = samplePrintInkAA(rUV);
                    rStock *= evalPrintInkAbsorption(rInk, rFibreH, rStock);
                }
                // Delicate natural cotton bounce on lower bevel (avoid thick harsh white skirt crescent)
                specRefl = rStock * F * lerp(0.44f, 0.16f, gNight);
            }
        }
    }

    // 5. Direct Active-Emitter Opal Lighting (paper foot pools + blocker shadows + facing neighbour bevels!)
    float3 emitterLit = 0.0f;
    uint eCount = min(gPieceCount, 96u);
    for (uint j = 0u; j < eCount; j++)
    {
        if (!isPaper && (int)j == hit.pieceIdx) continue;
        emitterLit += evalActiveEmitterContribution(j, selfPieceIdx, p, n, V, albedo, rough, coat, hitInset, hitSeat, hit.cut, isPaper, inkCov);
    }

    return directLit + specRefl + emitterLit + emission;
}

// =============================================================================
// KERNEL 4: Main Opal Path Tracer (4x RGSS Supersampling + Progressive HDR Accum)
// =============================================================================
[numthreads(8, 8, 1)]
void CSPathTraceReSTIR(uint3 tid : SV_DispatchThreadID)
{
    if (tid.x >= gWidth || tid.y >= gHeight) return;

    // Canonical 4-rooks Rotated Grid Supersampling (eliminates 1-spp aliasing & edge flicker!)
    static const float2 rgss4[4] = {
        float2(-0.375f, -0.125f),
        float2(+0.125f, -0.375f),
        float2(-0.125f, +0.375f),
        float2(+0.375f, +0.125f)
    };

    float2 resInv = 1.0f / float2(max(gWidth, 1u), max(gHeight, 1u));
    float3 hdrSum = 0.0f;

    [unroll]
    for (uint si = 0u; si < 4u; si++)
    {
        float2 jit = rgss4[si];
        if (gAccumCount > 0u)
        {
            // Small stratified jitter within each RGSS sub-cell ONLY during static accumulation!
            float2 r2 = r2Sample(tid.xy, gAccumCount * 4u + si) - 0.5f;
            jit += r2 * 0.25f;
        }
        float2 uv = (float2(tid.xy) + 0.5f + jit) * resInv;
        hdrSum += traceSampleRadiance(tid.xy, uv, si);
    }

    float3 curHDR = hdrSum * 0.25f;
    float3 outHDR = curHDR;
    if ((gFlags & 8u) != 0u && gAccumCount > 0u)
    {
        float3 prevHDR = gLightingPrev[tid.xy].rgb;
        float blend = 1.0f / float(min(gAccumCount, 63u) + 1u);
        outHDR = lerp(prevHDR, curHDR, blend);
    }

    gLightingA[tid.xy] = float4(clamp(outHDR, 0.0f, 32.0f), 1.0f);
}

// Unused legacy kernels retained as empty entry points for fallback safety
[numthreads(256, 1, 1)] void CSClearCaustics(uint3 tid : SV_DispatchThreadID) {}
[numthreads(256, 1, 1)] void CSCausticsPhoton(uint3 tid : SV_DispatchThreadID) {}
[numthreads(8, 8, 1)] void CSResolveCaustics(uint3 tid : SV_DispatchThreadID) {}
[numthreads(8, 8, 1)] void CSReSTIRSpatial(uint3 tid : SV_DispatchThreadID) {}
[numthreads(8, 8, 1)] void CSTemporalAccum(uint3 tid : SV_DispatchThreadID) {}
[numthreads(8, 8, 1)] void CSDenoiseATrous(uint3 tid : SV_DispatchThreadID) {}

// =============================================================================
// KERNELS 7a-7d: Quarter-Res Gaussian Optical PSF Pyramid + Opal film.glsl Curve
// =============================================================================
float3 sampleHDR(int2 p)
{
    int2 q = clamp(p, int2(0, 0), int2((int)gWidth - 1, (int)gHeight - 1));
    return gLightingA[q].rgb;
}

[numthreads(8, 8, 1)]
void CSBloomDownsample(uint3 tid : SV_DispatchThreadID)
{
    uint bw = gMeta0.x, bh = gMeta0.y;
    if (tid.x >= bw || tid.y >= bh) return;
    int2 baseP = int2(tid.xy) * 4;
    float3 sum = 0.0f;
    [unroll]
    for (int dy = 0; dy < 4; dy++)
    {
        [unroll]
        for (int dx = 0; dx < 4; dx++)
            sum += sampleHDR(baseP + int2(dx, dy));
    }
    gBloomPingUAV[tid.xy] = float4(sum * 0.0625f, 1.0f);
}

static const float gGauss7[7] = { 0.1456f, 0.1376f, 0.1162f, 0.0875f, 0.0588f, 0.0352f, 0.0188f };

[numthreads(8, 8, 1)]
void CSBloomBlurH(uint3 tid : SV_DispatchThreadID)
{
    uint bw = gMeta0.x, bh = gMeta0.y;
    if (tid.x >= bw || tid.y >= bh) return;
    float3 sum = gBloomPingSRV[tid.xy].rgb * gGauss7[0];
    [unroll]
    for (int k = 1; k < 7; k++)
    {
        int x0 = clamp((int)tid.x - k, 0, (int)bw - 1);
        int x1 = clamp((int)tid.x + k, 0, (int)bw - 1);
        sum += (gBloomPingSRV[int2(x0, (int)tid.y)].rgb + gBloomPingSRV[int2(x1, (int)tid.y)].rgb) * gGauss7[k];
    }
    gBloomPongUAV[tid.xy] = float4(sum, 1.0f);
}

[numthreads(8, 8, 1)]
void CSBloomBlurV(uint3 tid : SV_DispatchThreadID)
{
    uint bw = gMeta0.x, bh = gMeta0.y;
    if (tid.x >= bw || tid.y >= bh) return;
    float3 sum = gBloomPongSRV[tid.xy].rgb * gGauss7[0];
    [unroll]
    for (int k = 1; k < 7; k++)
    {
        int y0 = clamp((int)tid.y - k, 0, (int)bh - 1);
        int y1 = clamp((int)tid.y + k, 0, (int)bh - 1);
        sum += (gBloomPongSRV[int2((int)tid.x, y0)].rgb + gBloomPongSRV[int2((int)tid.x, y1)].rgb) * gGauss7[k];
    }
    gBloomPingUAV[tid.xy] = float4(sum, 1.0f);
}

// Exact Opal film.glsl printDensity curve (coupled highlight rolloff + crisp shadow toe + clean sRGB)
float3 printDensityCurve(float3 exposure)
{
    float3 h = max(0.0f, exposure);
    float Y = luma(h);
    h = lerp(h, Y, 0.20f * Y * Y / (1.85f + Y * Y));
    float peak = max(h.r, max(h.g, h.b));
    float toe = smoothstep(0.001f, 0.008f, peak) * (1.0f - smoothstep(0.008f, 0.036f, peak));
    h *= 1.0f - 0.19f * toe;
    float3 slope = 4.5f * h;
    return h * (slope + 0.16f) / (h * (slope + 1.06f) + 0.416f);
}

[numthreads(8, 8, 1)]
void CSPostOpticalFilm(uint3 tid : SV_DispatchThreadID)
{
    if (tid.x >= gWidth || tid.y >= gHeight) return;

    float3 ray = gLightingA[tid.xy].rgb;
    float2 uv = (float2(tid.xy) + 0.5f) / float2(gWidth, gHeight);
    float2 bTexel = float2(1.0f / max(float(gMeta0.x), 1.0f), 1.0f / max(float(gMeta0.y), 1.0f));
    float3 closeBlur = gBloomPingSRV.SampleLevel(gSamLinearClamp, uv, 0).rgb;
    float3 wideBlur = 0.25f * (
        gBloomPingSRV.SampleLevel(gSamLinearClamp, uv + bTexel * float2( 3.2f,  1.4f), 0).rgb +
        gBloomPingSRV.SampleLevel(gSamLinearClamp, uv + bTexel * float2(-3.2f, -1.4f), 0).rgb +
        gBloomPingSRV.SampleLevel(gSamLinearClamp, uv + bTexel * float2(-1.4f,  3.2f), 0).rgb +
        gBloomPingSRV.SampleLevel(gSamLinearClamp, uv + bTexel * float2( 1.4f, -3.2f), 0).rgb);

    // Exact film.glsl energy-conserving lens scatter + red film-base halation
    float3 lens = ray + 0.011f * (closeBlur - ray) + 0.007f * (wideBlur - ray);
    float3 back = lerp(closeBlur, wideBlur, float3(0.78f, 0.54f, 0.30f));
    float3 optical = lerp(lens, back, float3(0.008f, 0.0029f, 0.0011f));

    float2 q = uv - 0.5f;
    float falloff = 1.0f / (1.0f + 0.118f * dot(q, q));
    float3 linearCol = printDensityCurve(optical * (0.765f * falloff * falloff));
    float3 srgb = lerp(12.92f * linearCol, 1.055f * pow(max(linearCol, 0.0f), 1.0f / 2.4f) - 0.055f, step(0.0031308f, linearCol));

    if ((gFlags & 32u) != 0u && tid.x >= 14u && tid.x < 110u && tid.y >= 14u && tid.y < 30u)
    {
        uint bitIdx = (tid.x - 14u) / 18u;
        uint localX = (tid.x - 14u) % 18u;
        if (bitIdx < 5u && localX < 12u)
        {
            bool on = ((gFlags & (1u << bitIdx)) != 0u);
            float2 dC = float2(localX, tid.y - 14u) - float2(6.0f, 8.0f);
            if (dot(dC, dC) < 20.0f)
                srgb = lerp(srgb, on ? float3(0.18f, 0.85f, 0.45f) : float3(0.35f, 0.25f, 0.25f), 0.78f);
        }
    }

    gFinalOut[tid.xy] = float4(saturate(srgb), 1.0f);
}

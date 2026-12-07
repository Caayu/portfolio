# Trechos de código consultados

Snapshot somente leitura de Caayu/agi-engine @ 76d22e13d03dd62ab25d2718c19fbb1722028253. Números de linha do arquivo original; seleção para rastrear as afirmações, não uma cópia integral do código.

## engine/src/core/Application.cpp:85

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/core/Application.cpp#L85)

```text
85:         return 1;
86:     }
87:
88:     m_clock.reset();
89:     AGI_LOG_INFO("Direct3D 12 initialized on adapter: {}{}",
90:                 m_device.adapterName(),
91:                 m_device.isWarpAdapter() ? " (WARP12 Software)" : "");
92:
93:     while (!m_window.shouldClose()) {
94:         MemoryTracker::beginFrame();
95:         CpuProfiler::beginFrame();
96:
97:         bool exitLoop = false;
98:         {
99:             AGI_PROFILE_SCOPE(ProfileZoneId::Frame);
100:
101:             m_input.beginFrame();
102:             if (!m_window.pollEvents()) {
103:                 exitLoop = true;
104:             } else {
105:                 m_clock.tick();
106:
107:                 if (!m_window.isMinimized()) {
108:                     {
109:                         AGI_PROFILE_SCOPE(ProfileZoneId::SceneUpdate);
110:                         onUpdate(m_clock.deltaTime());
111:                     }
112:                     onRender();
113:                 }
114:             }
115:         }
116:
117:         CpuProfiler::endFrame();
118:         MemoryTracker::endFrame();
119:
120:         if (exitLoop || m_device.state() == GraphicsBackendState::Failed) {
121:             break;
122:         }
123:         if (m_window.isMinimized()) {
124: #ifdef _WIN32
125:             Sleep(16);
```

## engine/CMakeLists.txt:30

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/CMakeLists.txt#L30)

```text
30:     src/combat/BladeResolver.cpp
31:     src/combat/SwordCombat.cpp
32:     src/core/Application.cpp
33:     src/core/Log.cpp
34:     src/core/MemoryStats.cpp
35:     src/core/Profiler.cpp
36:     src/core/Time.cpp
37:     src/elements/Elements.cpp
38:     src/identity/Identity.cpp
39:     src/input/InputMap.cpp
40:     src/inventory/Inventory.cpp
41:     src/motion/CharacterCamera.cpp
42:     src/motion/CharacterController.cpp
43:     src/physics/CollisionShapes.cpp
44:     src/physics/ContinuousCollision.cpp
45:     src/physics/ConvexPolytope.cpp
46:     src/physics/DynamicAabbTree.cpp
47:     src/physics/Joints.cpp
48:     src/physics/Narrowphase.cpp
49:     src/physics/PhysicsMaterial.cpp
50:     src/physics/PhysicsWorld.cpp
51:     src/physics/RigidBody.cpp
52:     src/physics/RodMotionCast.cpp
53:     src/physics/Sensors.cpp
54:     src/physics/SpatialQuery.cpp
55:     src/platform/GamepadXInput.cpp
56:     src/platform/Input.cpp
57:     src/platform/WindowWin32.cpp
58:     src/progression/Progression.cpp
59:     src/renderer/GraphicsDevice.cpp
60:     src/renderer/Mesh.cpp
61:     src/renderer/Primitives.cpp
62:     src/renderer/Renderer.cpp
63:     src/renderer/Shader.cpp
64:     src/renderer/ShadowMap.cpp
65:     src/renderer/Texture2D.cpp
66:     src/renderer/UiRenderer.cpp
67:     src/ui/Ui.cpp
68:     src/rpg/RpgWorld.cpp
69:     src/social/Social.cpp
70:     src/scene/Camera.cpp
71:     src/scene/Scene.cpp
72:     src/scene/Transform.cpp
73: )
74:
75: target_include_directories(agi_engine
76:     PUBLIC
77:         $<BUILD_INTERFACE:${CMAKE_CURRENT_SOURCE_DIR}/include>
78:     PRIVATE
79:         ${CMAKE_CURRENT_SOURCE_DIR}/src
80: )
81:
82: if(AGI_DISTRIBUTION_BUILD OR NOT AGI_ENABLE_PROFILING)
83:     target_compile_definitions(agi_engine PUBLIC AGI_PROFILING_DEFAULT=0)
84: else()
85:     target_compile_definitions(agi_engine PUBLIC
86:         AGI_PROFILING_DEFAULT=$<IF:$<CONFIG:Distribution>,0,1>
87:     )
88: endif()
89:
90: target_link_libraries(agi_engine
91:     PUBLIC
92:         agi_project_warnings
93:     INTERFACE
94:         $<TARGET_OBJECTS:agi_memory_hooks>
95:     PRIVATE
96:         d3d12
97:         dxgi
98:         d3dcompiler
99:         user32
100:         gdi32
101:         xinput
102: )
103:
104: agi_apply_optimization_policy(agi_engine)
105:
106: # MemoryHooks.obj reaches every executable only through the link interface
```

## engine/src/renderer/GraphicsDevice.cpp:275

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/GraphicsDevice.cpp#L275)

```text
275:             m_adapterName = "Microsoft Basic Render Driver (WARP12)";
276:         }
277:     }
278:
279:     // 2. Create Direct Command Queue
280:     D3D12_COMMAND_QUEUE_DESC queueDesc{};
281:     queueDesc.Type     = D3D12_COMMAND_LIST_TYPE_DIRECT;
282:     queueDesc.Priority = D3D12_COMMAND_QUEUE_PRIORITY_NORMAL;
283:     queueDesc.Flags    = D3D12_COMMAND_QUEUE_FLAG_NONE;
284:
285:     hr = m_impl->device->CreateCommandQueue(
286:         &queueDesc, IID_PPV_ARGS(m_impl->commandQueue.ReleaseAndGetAddressOf()));
287:     if (FAILED(hr)) {
288:         AGI_LOG_ERROR("CreateCommandQueue failed (0x{:08X}).", static_cast<u32>(hr));
289:         return false;
```

## engine/src/renderer/GraphicsDevice.cpp:335

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/GraphicsDevice.cpp#L335)

```text
335:     m_impl->userTextureLogicalBytes  = 0;
336:     m_impl->userTexturePlacedBytes   = 0;
337:     m_impl->pendingDeferredPlacedBytes = 0;
338:     {
339:         D3D12_DESCRIPTOR_HEAP_DESC rtvHeapDesc{};
340:         rtvHeapDesc.NumDescriptors = kMaxRtvDescriptors;
341:         rtvHeapDesc.Type           = D3D12_DESCRIPTOR_HEAP_TYPE_RTV;
342:         rtvHeapDesc.Flags          = D3D12_DESCRIPTOR_HEAP_FLAG_NONE;
343:         if (FAILED(m_impl->device->CreateDescriptorHeap(
344:                 &rtvHeapDesc, IID_PPV_ARGS(m_impl->rtvHeap.ReleaseAndGetAddressOf())))) {
345:             return false;
346:         }
347:         m_impl->rtvDescriptorSize = m_impl->device->GetDescriptorHandleIncrementSize(D3D12_DESCRIPTOR_HEAP_TYPE_RTV);
348:
349:         D3D12_DESCRIPTOR_HEAP_DESC dsvHeapDesc{};
350:         dsvHeapDesc.NumDescriptors = kMaxDsvDescriptors;
351:         dsvHeapDesc.Type           = D3D12_DESCRIPTOR_HEAP_TYPE_DSV;
352:         dsvHeapDesc.Flags          = D3D12_DESCRIPTOR_HEAP_FLAG_NONE;
353:         if (FAILED(m_impl->device->CreateDescriptorHeap(
354:                 &dsvHeapDesc, IID_PPV_ARGS(m_impl->dsvHeap.ReleaseAndGetAddressOf())))) {
355:             return false;
356:         }
357:         m_impl->dsvDescriptorSize = m_impl->device->GetDescriptorHandleIncrementSize(D3D12_DESCRIPTOR_HEAP_TYPE_DSV);
358:
359:         D3D12_DESCRIPTOR_HEAP_DESC srvHeapDesc{};
360:         srvHeapDesc.NumDescriptors = kMaxSrvDescriptors;
361:         srvHeapDesc.Type           = D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV;
362:         srvHeapDesc.Flags          = D3D12_DESCRIPTOR_HEAP_FLAG_SHADER_VISIBLE;
363:         if (FAILED(m_impl->device->CreateDescriptorHeap(
364:                 &srvHeapDesc, IID_PPV_ARGS(m_impl->srvHeap.ReleaseAndGetAddressOf())))) {
365:             return false;
366:         }
367:         m_impl->srvDescriptorSize = m_impl->device->GetDescriptorHandleIncrementSize(D3D12_DESCRIPTOR_HEAP_TYPE_CBV_SRV_UAV);
368:     }
369:
370:     // 5. Create Per-Frame Command Allocators, Persistently Mapped Upload Arenas & Command Lists
371:     for (u32 i = 0; i < kFrameCount; ++i) {
372:         if (FAILED(m_impl->device->CreateCommandAllocator(
373:                 D3D12_COMMAND_LIST_TYPE_DIRECT,
374:                 IID_PPV_ARGS(m_impl->commandAllocators[i].ReleaseAndGetAddressOf())))) {
375:             return false;
376:         }
377:         if (!m_impl->uploadArenas[i].create(
378:                 m_impl->device.Get(),
379:                 desc.frameUploadArenaBytes,
380:                 desc.maxFrameUploadArenaBytes,
381:                 desc.allowUploadArenaGrowth)) {
382:             return false;
383:         }
384:         m_impl->frameFenceValues[i] = 0;
385:     }
386:
387:     if (FAILED(m_impl->device->CreateCommandList(
388:             0,
389:             D3D12_COMMAND_LIST_TYPE_DIRECT,
390:             m_impl->commandAllocators[0].Get(),
391:             nullptr,
392:             IID_PPV_ARGS(m_impl->commandList.ReleaseAndGetAddressOf())))) {
393:         return false;
394:     }
395:     if (!m_impl->checked(GraphicsFault::ListClose, [&] { return m_impl->commandList->Close(); })) return false;
396:     m_impl->isFrameOpen            = false;
397:     m_impl->nextFenceValue         = 1;
398:     m_impl->lastSignaledFenceValue = 0;
399:
400:     if (FAILED(m_impl->device->CreateCommandAllocator(
401:             D3D12_COMMAND_LIST_TYPE_DIRECT,
402:             IID_PPV_ARGS(m_impl->uploadAllocator.ReleaseAndGetAddressOf())))) {
403:         return false;
404:     }
405:     if (FAILED(m_impl->device->CreateCommandList(
406:             0,
407:             D3D12_COMMAND_LIST_TYPE_DIRECT,
408:             m_impl->uploadAllocator.Get(),
409:             nullptr,
410:             IID_PPV_ARGS(m_impl->uploadCommandList.ReleaseAndGetAddressOf())))) {
```

## engine/src/renderer/GraphicsDevice.cpp:523

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/GraphicsDevice.cpp#L523)

```text
523: bool GraphicsDevice::beginFrame(const math::Vec4& clearColor) {
524:     if (!m_impl || !m_impl->ready() || m_impl->isFrameOpen) return false;
525:     const u32 idx           = m_impl->frameIndex;
526:     const u64 requiredFence = m_impl->frameFenceValues[idx];
527:
528:     {
529:         AGI_PROFILE_SCOPE(ProfileZoneId::FenceWait);
530:         if (!m_impl->waitForFence(requiredFence)) return false;
531:         m_impl->reclaimCompletedResources(false);
532:         if (!m_impl->ready()) return false;
533:     }
534:
535:     AGI_PROFILE_SCOPE(ProfileZoneId::RenderPrep);
536:
537:     // Harvest previous frame's resolved GPU timestamps for this slot (guaranteed complete, zero global wait)
538:     if (m_impl->gpuProfilingActive && m_impl->gpuQuerySlots[idx].submitted) {
539:         m_impl->harvestCompletedGpuSlot(idx);
540:     }
541:     m_impl->gpuQuerySlots[idx].resetForRecording(m_impl->submittedFrameCounter + 1u);
542:
543:     m_impl->uploadArenas[idx].reset();
544:     if (!m_impl->checked(GraphicsFault::AllocatorReset, [&] { return m_impl->commandAllocators[idx]->Reset(); }) ||
545:         !m_impl->checked(GraphicsFault::ListReset, [&] { return m_impl->commandList->Reset(m_impl->commandAllocators[idx].Get(), nullptr); })) return false;
546:     m_impl->isFrameOpen = true;
547:     m_impl->frameGeometry = {}; // Reset() dropped every input-assembler binding
548:
549:     m_impl->beginGpuPass(GpuPassId::TotalFrame);
550:     m_impl->beginGpuPass(GpuPassId::ClearAndSetup);
551:
552:     // Transition current backbuffer: PRESENT -> RENDER_TARGET
553:     const D3D12_RESOURCE_BARRIER toRenderTarget = makeTransitionBarrier(
554:         m_impl->renderTargets[idx].Get(),
555:         D3D12_RESOURCE_STATE_PRESENT,
556:         D3D12_RESOURCE_STATE_RENDER_TARGET
557:     );
558:     m_impl->commandList->ResourceBarrier(1, &toRenderTarget);
559:
560:     m_impl->bindMainRenderTargets();
561:
562:     const FLOAT rgba[4] = {clearColor.x, clearColor.y, clearColor.z, clearColor.w};
563:     m_impl->commandList->ClearRenderTargetView(m_impl->rtvHandles[idx], rgba, 0, nullptr);
564:     m_impl->commandList->ClearDepthStencilView(
565:         m_impl->mainDsvHandle, D3D12_CLEAR_FLAG_DEPTH, 1.0f, 0, 0, nullptr);
566:
567:     m_impl->endGpuPass(GpuPassId::ClearAndSetup);
568:     return true;
569: }
570:
571: bool GraphicsDevice::endFrame() {
572:     if (!m_impl || !m_impl->ready() || !m_impl->isFrameOpen) return false;
573:     AGI_PROFILE_SCOPE(ProfileZoneId::CommandSubmission);
574:
575:     const u32 idx = m_impl->frameIndex;
576:     m_impl->lastRenderedFrameIndex = idx;
577:
578:     // Transition current backbuffer: RENDER_TARGET -> PRESENT
579:     const D3D12_RESOURCE_BARRIER toPresent = makeTransitionBarrier(
580:         m_impl->renderTargets[idx].Get(),
581:         D3D12_RESOURCE_STATE_RENDER_TARGET,
582:         D3D12_RESOURCE_STATE_PRESENT
583:     );
584:     m_impl->commandList->ResourceBarrier(1, &toPresent);
585:
586:     m_impl->endGpuPass(GpuPassId::TotalFrame);
587:     m_impl->resolveActiveFrameGpuQueries();
588:
589:     if (!m_impl->checked(GraphicsFault::ListClose, [&] { return m_impl->commandList->Close(); })) return false;
590:     m_impl->isFrameOpen = false;
591:
592:     ID3D12CommandList* cmdLists[] = {m_impl->commandList.Get()};
593:     m_impl->commandQueue->ExecuteCommandLists(1, cmdLists);
594:
595:     if (m_impl->inject(GraphicsFault::Present)) return m_impl->fail(GraphicsFault::Present, E_FAIL);
596:     if (m_impl->swapChain) {
597:         const UINT syncInterval = m_vsync ? 1u : 0u;
598:         const UINT presentFlags = (!m_vsync && m_impl->allowTearing) ? DXGI_PRESENT_ALLOW_TEARING : 0u;
599:         if (!m_impl->checked(GraphicsFault::Present, [&] { return m_impl->swapChain->Present(syncInterval, presentFlags); })) return false;
600:     }
601:
602:     u64 fenceValue = 0;
603:     if (!m_impl->signal(fenceValue)) return false;
604:     m_impl->frameFenceValues[idx]  = fenceValue;
605:     ++m_impl->submittedFrameCounter;
606:     if (m_impl->gpuProfilingActive && m_impl->gpuQuerySlots[idx].allocatedQueries > 0u) {
607:         m_impl->gpuQuerySlots[idx].submitted = true;
608:     }
609:     m_impl->finalizeOpenFrameRetirements(fenceValue);
610:
611:     if (m_impl->swapChain) {
612:         m_impl->frameIndex = m_impl->swapChain->GetCurrentBackBufferIndex();
613:     } else {
614:         m_impl->frameIndex = (idx + 1u) % m_impl->bufferCount;
615:     }
616:     return true;
```

## engine/src/renderer/D3D12Internal.hpp:113

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/D3D12Internal.hpp#L113)

```text
113: struct FrameUploadArena {
114:     struct Page {
115:         ComPtr<ID3D12Resource>    buffer;
116:         u8*                       mappedPtr{nullptr};
117:         D3D12_GPU_VIRTUAL_ADDRESS gpuBase{0};
118:         usize                     capacity{0};
119:         usize                     offset{0};
120:     };
121:
122:     ID3D12Device*     ownerDevice{nullptr};
123:     std::vector<Page> pages;
124:     usize             activePageIndex{0};
125:     usize             basePageCapacity{kDefaultFrameArenaBytes};
126:     usize             maxTotalCapacity{64u * 1024u * 1024u};
127:     usize             totalCapacityBytes{0};
128:     usize             frameUsedBytes{0};
129:     usize             peakUsedBytes{0};
130:     u32               frameAllocationCount{0};
131:     u32               frameOverflowCount{0};
132:     u64               totalOverflowCount{0};
```

## engine/src/renderer/D3D12Internal.hpp:290

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/D3D12Internal.hpp#L290)

```text
290:                 const usize newOffset = alignedOffset + paddedSize;
291:                 frameUsedBytes  += (newOffset - candidate.offset);
292:                 candidate.offset = newOffset;
293:                 peakUsedBytes    = std::max(peakUsedBytes, frameUsedBytes);
294:                 ++frameAllocationCount;
295:                 return FrameUploadAllocation{
296:                     .cpuPtr       = candidate.mappedPtr + alignedOffset,
297:                     .gpuAddress   = candidate.gpuBase + static_cast<u64>(alignedOffset),
298:                     .sizeBytes    = sizeBytes,
299:                     .alignedBytes = paddedSize
300:                 };
301:             }
302:         }
303:
304:         // 3. Grow by chaining a new upload page if permitted and within budget.
305:         // Existing pages stay untouched and mapped so all GPU virtual addresses already
306:         // bound in the open command list remain 100% valid until fence completion.
307:         if (allowGrowth && ownerDevice != nullptr && totalCapacityBytes < maxTotalCapacity) {
308:             const usize remainingBudget = alignDown(
309:                 maxTotalCapacity - totalCapacityBytes,
310:                 D3D12_CONSTANT_BUFFER_DATA_PLACEMENT_ALIGNMENT
311:             );
312:             usize minPageBytes = 0;
313:             if (alignUpChecked(paddedSize, D3D12_CONSTANT_BUFFER_DATA_PLACEMENT_ALIGNMENT, minPageBytes) &&
314:                 minPageBytes <= remainingBudget) {
315:                 usize growthTarget = std::max({basePageCapacity, minPageBytes, totalCapacityBytes});
316:                 usize alignedGrowth = minPageBytes;
317:                 if (alignUpChecked(growthTarget, D3D12_CONSTANT_BUFFER_DATA_PLACEMENT_ALIGNMENT, alignedGrowth)) {
318:                     growthTarget = std::min(alignedGrowth, remainingBudget);
319:                 } else {
320:                     growthTarget = remainingBudget;
321:                 }
322:                 growthTarget = std::max(growthTarget, minPageBytes);
323:
324:                 if (appendPage(growthTarget)) {
325:                     activePageIndex = pages.size() - 1u;
326:                     Page& fresh     = pages[activePageIndex];
327:                     fresh.offset    = paddedSize;
328:                     frameUsedBytes += paddedSize;
329:                     peakUsedBytes   = std::max(peakUsedBytes, frameUsedBytes);
330:                     ++frameAllocationCount;
331:                     return FrameUploadAllocation{
332:                         .cpuPtr       = fresh.mappedPtr,
333:                         .gpuAddress   = fresh.gpuBase,
334:                         .sizeBytes    = sizeBytes,
335:                         .alignedBytes = paddedSize
336:                     };
337:                 }
338:             }
339:         }
340:
341:         return recordOverflow(paddedSize);
342:     }
343:
344:     template <typename T>
345:     [[nodiscard]] FrameUploadAllocation allocateConstant(const T& data) noexcept {
346:         static_assert(sizeof(T) % 16 == 0, "HLSL cbuffer struct must be 16-byte aligned.");
347:         FrameUploadAllocation alloc = allocate(
348:             sizeof(T), D3D12_CONSTANT_BUFFER_DATA_PLACEMENT_ALIGNMENT);
349:         if (alloc.isValid()) {
350:             std::memcpy(alloc.cpuPtr, &data, sizeof(T));
351:         }
```

## engine/src/renderer/D3D12Internal.hpp:885

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/D3D12Internal.hpp#L885)

```text
885:         if (!gpuProfilingActive || !isFrameOpen || !timestampQueryHeap || !timestampReadbackBuffer) {
886:             return;
887:         }
888:         const GpuQuerySlotState& slot = gpuQuerySlots[frameIndex];
889:         if (slot.allocatedQueries == 0u) {
890:             return;
891:         }
892:         const UINT slotBaseQuery    = frameIndex * kQueriesPerFrameSlot;
893:         const UINT64 dstByteOffset  = static_cast<UINT64>(slotBaseQuery) * sizeof(u64);
894:         commandList->ResolveQueryData(
895:             timestampQueryHeap.Get(),
896:             D3D12_QUERY_TYPE_TIMESTAMP,
897:             slotBaseQuery,
898:             slot.allocatedQueries,
899:             timestampReadbackBuffer.Get(),
900:             dstByteOffset
901:         );
902: #endif
903:     }
904:
905:     void harvestCompletedGpuSlot(u32 slotIdx) const noexcept {
906: #if AGI_ENABLE_PROFILING
907:         if (!gpuProfilingActive || !timestampReadbackBuffer || gpuTimestampFrequencyHz == 0u) {
908:             return;
909:         }
910:         GpuQuerySlotState& slot = gpuQuerySlots[slotIdx];
911:         if (!slot.submitted || slot.allocatedQueries == 0u) {
912:             slot.submitted = false;
913:             return;
914:         }
915:
916:         const usize slotBaseQuery = static_cast<usize>(slotIdx) * kQueriesPerFrameSlot;
917:         const SIZE_T byteOffset   = slotBaseQuery * sizeof(u64);
918:         const SIZE_T byteLength   = static_cast<SIZE_T>(slot.allocatedQueries) * sizeof(u64);
919:         const D3D12_RANGE readRange{byteOffset, byteOffset + byteLength};
920:
921:         void* mappedPtr = nullptr;
922:         if (FAILED(timestampReadbackBuffer->Map(0, &readRange, &mappedPtr)) || mappedPtr == nullptr) {
923:             slot.submitted = false;
924:             return;
925:         }
926:
927:         const auto* slotTimestamps = reinterpret_cast<const u64*>(
928:             static_cast<const u8*>(mappedPtr) + byteOffset);
929:
930:         GpuFrameProfile profile{};
931:         profile.valid                 = true;
932:         profile.completedFrameNumber  = slot.frameNumber;
933:         profile.timestampFrequencyHz  = gpuTimestampFrequencyHz;
934:         profile.readbackLatencyFrames = (submittedFrameCounter >= slot.frameNumber)
935:             ? static_cast<u32>(submittedFrameCounter - slot.frameNumber)
936:             : 0u;
937:
938:         const f64 invFreqToUs = 1000000.0 / static_cast<f64>(gpuTimestampFrequencyHz);
939:         for (usize p = 0; p < kGpuPassCount; ++p) {
940:             GpuPassTiming& dst = profile.passes[p];
941:             dst.pass           = static_cast<GpuPassId>(p);
942:
943:             const u32 localOffset = slot.passQueryOffsets[p];
944:             if (localOffset != UINT32_MAX && (localOffset + 1u) < slot.allocatedQueries) {
945:                 const u64 t0 = slotTimestamps[localOffset];
946:                 const u64 t1 = slotTimestamps[localOffset + 1u];
947:                 dst.active        = true;
948:                 dst.gpuDurationUs = (t1 >= t0) ? (static_cast<f64>(t1 - t0) * invFreqToUs) : 0.0;
949:                 dst.cpuRecordUs   = CpuProfiler::ticksToMicroseconds(slot.cpuElapsedTicks[p]);
950:             }
951:         }
952:
953:         const D3D12_RANGE emptyWriteRange{0, 0};
954:         timestampReadbackBuffer->Unmap(0, &emptyWriteRange);
955:
956:         slot.submitted = false;
957:         if (completedProfileCount < kCompletedProfileCapacity) completedProfiles[completedProfileCount++] = profile;
958:         else ++droppedProfiles;
959:         if (!lastCompletedGpuProfile.valid ||
960:             profile.completedFrameNumber >= lastCompletedGpuProfile.completedFrameNumber) {
961:             lastCompletedGpuProfile = profile;
962:         }
963: #else
964:         (void)slotIdx;
965: #endif
966:     }
967:
968:     // Non-blocking harvest of any frame slot whose fence has ALREADY completed on the GPU.
969:     // Never calls SetEventOnCompletion or WaitForSingleObject.
970:     void pollReadyGpuQueriesNonBlocking() const noexcept {
971: #if AGI_ENABLE_PROFILING
972:         if (!gpuProfilingActive || !fence) {
973:             return;
974:         }
975:         u64 completedFence = 0;
976:         if (!completedValue(completedFence)) return;
977:
978:         // Harvest older frame numbers first so lastCompletedGpuProfile ends at the newest completed frame
979:         std::array<u32, kFrameCount> order{};
980:         for (u32 i = 0; i < kFrameCount; ++i) {
981:             order[i] = i;
982:         }
983:         std::sort(order.begin(), order.end(), [&](u32 a, u32 b) {
984:             return gpuQuerySlots[a].frameNumber < gpuQuerySlots[b].frameNumber;
985:         });
986:
987:         for (u32 s : order) {
988:             if (gpuQuerySlots[s].submitted &&
989:                 frameFenceValues[s] > 0u &&
990:                 frameFenceValues[s] <= completedFence) {
991:                 harvestCompletedGpuSlot(s);
992:             }
993:         }
994: #endif
995:     }
996:
997:     bool waitForGpuIdle() {
```

## engine/src/renderer/Renderer.cpp:440

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/Renderer.cpp#L440)

```text
440: void Renderer::renderScene(GraphicsDevice& device, const Scene& scene, const math::Vec3& shadowFocusPoint) {
441:     m_stats = RenderStats{};
442:     GraphicsDevice::Impl* devImpl      = device.impl();
443:     if (!devImpl || !devImpl->ready() || !devImpl->isFrameOpen || m_impl->ownerGeneration != devImpl->generation) return;
444:     ID3D12GraphicsCommandList* cmdList = devImpl->commandList.Get();
445:     FrameUploadArena& arena            = devImpl->uploadArenas[devImpl->frameIndex];
446:     const u32 geometryBindsBefore      = devImpl->frameGeometry.geometryBinds;
447:
448:     const DirectionalLight& dirLight = scene.directionalLight();
449:     const PointLight& ptLight        = scene.pointLight();
450:     const EnvironmentSettings& env   = scene.environment();
451:     const Camera& camera             = scene.camera();
452:
453:     const math::Mat4 viewProj      = camera.viewProjectionMatrix();
454:     const math::Mat4 lightViewProj =
455:         computeDirectionalShadowViewProj(dirLight, shadowFocusPoint, m_impl->shadowMap.resolution());
456:     const Frustum viewFrustum      = m_frustumCullingEnabled ? Frustum::fromViewProj(viewProj) : Frustum{};
457:     const Frustum lightFrustum     = (m_frustumCullingEnabled && dirLight.castsShadows)
458:         ? Frustum::fromViewProj(lightViewProj)
459:         : Frustum{};
460:
```

## engine/src/renderer/Renderer.cpp:509

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/Renderer.cpp#L509)

```text
509:     // command list may reference it. m_impl->objectCb is CPU-only scratch
510:     // (GPU virtual addresses), rebuilt every frame and never read across frames.
511:     // -------------------------------------------------------------------------
512:     const std::span<const Entity> entities = scene.entities();
513:     std::vector<D3D12_GPU_VIRTUAL_ADDRESS>& objectCb = m_impl->objectCb;
514:     std::vector<u8>& passMask                        = m_impl->passMask;
515:     {
516:         AGI_PROFILE_SCOPE(ProfileZoneId::RenderPrep);
517:         objectCb.resize(entities.size()); // capacity reused after the first frame
518:         passMask.resize(entities.size());
519:         for (usize i = 0; i < entities.size(); ++i) {
520:             const Entity& entity = entities[i];
521:             objectCb[i] = 0;
522:             passMask[i] = 0;
523:             if (!entity.visible || !entity.mesh) {
524:                 continue;
525:             }
526:
527:             u8 mask = 0x3u; // bit 0: forward, bit 1: shadow
528:             if (m_frustumCullingEnabled) {
529:                 const AABB worldBox = computeEntityWorldAabb(entity.mesh->localBounds(), entity.transform);
530:                 const bool inView   = viewFrustum.intersectsAabb(worldBox);
531:                 const bool inShadow = dirLight.castsShadows && entity.castsShadow && lightFrustum.intersectsAabb(worldBox);
532:                 if (!inView) {
533:                     ++m_stats.culledDraws;
534:                 }
535:                 mask = (inView ? 0x1u : 0x0u) | (inShadow ? 0x2u : 0x0u);
536:                 if (mask == 0u) {
537:                     continue;
538:                 }
539:             }
540:             passMask[i] = mask;
541:
542:             const FrameUploadAllocation objCbAlloc = arena.allocate(sizeof(PerObjectCBData));
543:             if (!objCbAlloc.isValid()) {
544:                 // Same accounting as v0.2: one dropped draw per pass it would join.
545:                 if ((mask & 0x1u) != 0u) {
546:                     ++m_stats.droppedDraws;
547:                 }
548:                 if (dirLight.castsShadows && entity.castsShadow && (mask & 0x2u) != 0u) {
549:                     ++m_stats.droppedDraws;
550:                 }
551:                 continue;
552:             }
553:             // Built in place: no stack copy and no memcpy into the arena.
554:             PerObjectCBData* objData = new (objCbAlloc.cpuPtr) PerObjectCBData;
555:             entity.transform.worldAndNormalMatrices(objData->world, objData->normalMatrix);
556:             std::memcpy(objData->baseColor, &entity.material.baseColor, sizeof(objData->baseColor));
557:             std::memcpy(objData->uvScale, &entity.material.uvScale, sizeof(objData->uvScale));
558:             objData->specularStrength = entity.material.specularStrength;
559:             objData->shininess        = entity.material.shininess;
560:             ++m_stats.transformBuilds;
561:             ++m_stats.objectConstantUploads;
562:             m_stats.objectConstantBytes += objCbAlloc.alignedBytes;
563:             objectCb[i] = objCbAlloc.gpuAddress;
564:         }
565:     }
566:
567:     // -------------------------------------------------------------------------
568:     // Pass 1: Directional Shadow Map Pass (Depth-Only PSO)
569:     // -------------------------------------------------------------------------
570:     if (dirLight.castsShadows) {
571:         AGI_PROFILE_SCOPE(ProfileZoneId::ShadowPass);
572:         devImpl->beginGpuPass(GpuPassId::ShadowPass);
573:
574:         m_impl->shadowMap.beginPass(device);
575:         cmdList->SetPipelineState(m_impl->shadowPso.Get());
576:
577:         for (usize i = 0; i < entities.size(); ++i) {
578:             const Entity& entity = entities[i];
579:             if (!entity.visible || !entity.castsShadow || !entity.mesh || objectCb[i] == 0 || (passMask[i] & 0x2u) == 0u) {
580:                 continue; // a failed upload was already counted as dropped
581:             }
582:             cmdList->SetGraphicsRootConstantBufferView(1, objectCb[i]);
583:
584:             entity.mesh->draw(device);
585:             ++m_stats.shadowDrawCalls;
586:         }
587:
588:         m_impl->shadowMap.endPass(device);
589:         devImpl->endGpuPass(GpuPassId::ShadowPass);
590:     }
591:
592:     // -------------------------------------------------------------------------
593:     // Pass 2: Main Forward Lighting Pass (LitForward PSO)
594:     // -------------------------------------------------------------------------
595:     {
596:         AGI_PROFILE_SCOPE(ProfileZoneId::ForwardPass);
597:         devImpl->beginGpuPass(GpuPassId::ForwardPass);
598:
599:         cmdList->SetPipelineState(m_impl->litPso.Get());
600:         cmdList->SetGraphicsRootDescriptorTable(3, m_impl->shadowMap.impl()->srvHandle.gpu);
601:
602:         // Albedo table currently bound to root parameter 2 in this pass. The
603:         // root signature was set on this command list above, so nothing is
604:         // bound yet; 0 is never a valid descriptor handle.
605:         u64 boundAlbedo = 0;
606:
607:         for (usize i = 0; i < entities.size(); ++i) {
608:             const Entity& entity = entities[i];
609:             if (!entity.visible || !entity.mesh || objectCb[i] == 0 || (passMask[i] & 0x1u) == 0u) {
610:                 continue;
611:             }
612:             cmdList->SetGraphicsRootConstantBufferView(1, objectCb[i]);
613:
614:             const Texture2D* tex = (entity.material.albedoTexture &&
615:                                     entity.material.albedoTexture->impl()->srvHandle.isValid() &&
616:                                     entity.material.albedoTexture->impl()->ownerGeneration == devImpl->generation)
617:                 ? entity.material.albedoTexture.get()
618:                 : m_impl->whiteTexture.get();
619:             const D3D12_GPU_DESCRIPTOR_HANDLE albedo = tex->impl()->srvHandle.gpu;
620:             if (albedo.ptr != boundAlbedo) {
621:                 cmdList->SetGraphicsRootDescriptorTable(2, albedo);
622:                 boundAlbedo = albedo.ptr;
623:                 ++m_stats.textureBinds;
624:             }
625:
626:             entity.mesh->draw(device);
627:             ++m_stats.drawCalls;
628:             m_stats.trianglesSubmitted += entity.mesh->indexCount() / 3u;
629:         }
630:
631:         devImpl->endGpuPass(GpuPassId::ForwardPass);
```

## engine/src/renderer/ShadowMap.cpp:94

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/ShadowMap.cpp#L94)

```text
94:
95: void ShadowMap::beginPass(GraphicsDevice& device) {
96:     if (!device.impl()->ready() || !device.impl()->isFrameOpen ||
97:         m_impl->ownerGeneration != device.impl()->generation || !m_impl->depthTex) return;
98:     ID3D12GraphicsCommandList* cmdList = device.impl()->commandList.Get();
99:
100:     const D3D12_RESOURCE_BARRIER toDepthWrite = makeTransitionBarrier(
101:         m_impl->depthTex.Get(),
102:         D3D12_RESOURCE_STATE_PIXEL_SHADER_RESOURCE,
103:         D3D12_RESOURCE_STATE_DEPTH_WRITE
104:     );
105:     cmdList->ResourceBarrier(1, &toDepthWrite);
106:
107:     cmdList->RSSetViewports(1, &m_impl->viewport);
108:     cmdList->RSSetScissorRects(1, &m_impl->scissorRect);
109:     cmdList->OMSetRenderTargets(0, nullptr, FALSE, &m_impl->dsvHandle.cpu);
110:     cmdList->ClearDepthStencilView(
111:         m_impl->dsvHandle.cpu, D3D12_CLEAR_FLAG_DEPTH, 1.0f, 0, 0, nullptr);
112: }
113:
114: void ShadowMap::endPass(GraphicsDevice& device) {
115:     if (!device.impl()->ready() || !device.impl()->isFrameOpen ||
116:         m_impl->ownerGeneration != device.impl()->generation || !m_impl->depthTex) return;
117:     ID3D12GraphicsCommandList* cmdList = device.impl()->commandList.Get();
118:
119:     const D3D12_RESOURCE_BARRIER toShaderResource = makeTransitionBarrier(
120:         m_impl->depthTex.Get(),
121:         D3D12_RESOURCE_STATE_DEPTH_WRITE,
122:         D3D12_RESOURCE_STATE_PIXEL_SHADER_RESOURCE
123:     );
124:     cmdList->ResourceBarrier(1, &toShaderResource);
125:
126:     device.impl()->bindMainRenderTargets();
```

## engine/src/renderer/BuiltinShaders.hpp:113

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/BuiltinShaders.hpp#L113)

```text
113: float3 srgbToLinear(float3 c)
114: {
115:     return pow(max(c, 0.0f), 2.2f);
116: }
117:
118: float3 linearToSrgb(float3 c)
119: {
120:     return pow(saturate(c), 1.0f / 2.2f);
121: }
122:
123: float3 acesToneMap(float3 x)
124: {
125:     const float a = 2.51f;
126:     const float b = 0.03f;
127:     const float c = 2.43f;
128:     const float d = 0.59f;
129:     const float e = 0.14f;
130:     return saturate((x * (a * x + b)) / (x * (c * x + d) + e));
```

## engine/src/renderer/BuiltinShaders.hpp:164

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/BuiltinShaders.hpp#L164)

```text
164:     // 3x3 Percentage-Closer Filtering (PCF)
165:     float shadowSum = 0.0f;
166:     [unroll]
167:     for (int y = -1; y <= 1; ++y)
168:     {
169:         [unroll]
170:         for (int x = -1; x <= 1; ++x)
171:         {
172:             float2 offset = float2((float)x, (float)y) * uShadowTexelSize;
173:             shadowSum += tShadowMap.SampleCmpLevelZero(sShadowCmp, shadowUV + offset, compareDepth);
174:         }
175:     }
176:
177:     // Shadows end where the map ends: fade over its last tenth instead of
178:     // cutting them along a line that follows the player.
179:     float2 fromCentre = abs(shadowUV - 0.5f) * 2.0f;
180:     float fade = saturate((1.0f - max(fromCentre.x, fromCentre.y)) * 10.0f);
181:     return lerp(1.0f, shadowSum / 9.0f, fade);
```

## engine/src/renderer/BuiltinShaders.hpp:185

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/renderer/BuiltinShaders.hpp#L185)

```text
185:     float3 N = normalize(input.normal);
186:     float3 V = normalize(uCameraPos - input.worldPos);
187:
188:     float4 texSample = tAlbedo.Sample(sLinear, input.uv);
189:     float3 albedo = srgbToLinear(texSample.rgb * uBaseColor.rgb * input.color.rgb);
190:
191:     float hemi = N.y * 0.5f + 0.5f;
192:     float3 ambientIrradiance = lerp(srgbToLinear(uGroundColor), srgbToLinear(uSkyColor), hemi) * uAmbientIntensity;
193:     float3 lighting = albedo * ambientIrradiance;
194:
195:     float3 Ldir = normalize(-uDirLightDir);
196:     float NdotL = max(dot(N, Ldir), 0.0f);
197:     if (NdotL > 0.0f)
198:     {
199:         float shadow = computeShadowFactor(input.worldPos, N, Ldir);
200:         float3 H = normalize(Ldir + V);
201:         float spec = pow(max(dot(N, H), 0.0f), max(uShininess, 1.0f)) * uSpecularStrength;
202:
203:         float3 radiance = srgbToLinear(uDirLightColor) * uDirLightIntensity * shadow;
204:         lighting += (albedo * NdotL + spec * NdotL) * radiance;
205:     }
206:
207:     if (uPointLightIntensity > 0.001f && uPointLightRange > 0.01f)
208:     {
209:         float3 toLight = uPointLightPos - input.worldPos;
210:         float dist = length(toLight);
211:         if (dist < uPointLightRange)
212:         {
213:             float3 Lpt = toLight / max(dist, 1.0e-4f);
214:             float ndlPt = max(dot(N, Lpt), 0.0f);
215:
216:             float distRatio = dist / uPointLightRange;
217:             float window = saturate(1.0f - distRatio * distRatio * distRatio * distRatio);
218:             float attenuation = (window * window) / (dist * dist + 1.0f);
219:
220:             float3 Hpt = normalize(Lpt + V);
221:             float specPt = pow(max(dot(N, Hpt), 0.0f), max(uShininess, 1.0f)) * uSpecularStrength;
222:
223:             float3 ptRadiance = srgbToLinear(uPointLightColor) * uPointLightIntensity * attenuation;
224:             lighting += (albedo * ndlPt + specPt * ndlPt) * ptRadiance;
225:         }
226:     }
227:
228:     float viewDist = length(uCameraPos - input.worldPos);
229:     float fogFactor = smoothstep(uFogStart, uFogEnd, viewDist);
230:     float3 fogLinear = srgbToLinear(uFogColor);
231:     lighting = lerp(lighting, fogLinear, fogFactor);
232:
233:     float3 mapped = acesToneMap(lighting);
234:     float3 finalSrgb = linearToSrgb(mapped);
235:
236:     return float4(finalSrgb, uBaseColor.a * texSample.a);
```

## engine/include/agi/physics/PhysicsWorld.hpp:25

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/include/agi/physics/PhysicsWorld.hpp#L25)

```text
25:     BruteForce  = 2  // the v0.3 packed O(N^2) loop
26: };
27: // Measured crossover (v0.4, Release, uniform dense workload): the packed
28: // quadratic loop wins at 128 bodies (8 vs 12 us), the trees from ~300 on.
29: inline constexpr usize kAutoTreeMinBodies = 256;
30:
31: struct PhysicsConfig {
32:     math::Vec3 gravity{0.0f, -9.81f, 0.0f};
33:     f32        fixedDeltaTime{1.0f / 120.0f};
34:     u32        maxSubStepsPerFrame{8};
35:     u32        velocityIterations{16};
36:     u32        positionIterations{5};
37:     f32        restitutionVelocityThreshold{1.0f}; // Below 1.0 m/s inelastic to prevent micro-bounce jitter
38:     f32        penetrationSlop{0.003f};
39:     f32        positionCorrectionBeta{0.35f};
40:     bool       enableWarmStarting{true};
41:     bool       enableSleeping{true};
42:     // v0.5: strength of kinematic bodies. A kinematic body has infinite mass,
```

## engine/src/physics/Narrowphase.cpp:48

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/physics/Narrowphase.cpp#L48)

```text
48: // Bounded clipping scratch (v0.3, D04). Replaces six heap vectors per
49: // face-face box contact with fixed stack storage.
50: //
51: // Capacity proof (independent of convexity and of floating-point rounding):
52: // one Sutherland-Hodgman pass emits, per input edge (a -> b), b when b is
53: // inside, plus one intersection when the inside flag changes. So
54: // out = I + C, where I = inside vertices and C = sign changes around the
55: // cycle. Every outside run is bounded by two changes and there are at most
56: // min(I, O) runs, so C <= 2 min(I, O) with I + O = n, giving
57: // out <= n + floor(n / 2). Starting from the 4-vertex incident face, the four
58: // side planes give 4 -> 6 -> 9 -> 13 -> 19 vertices at most. NaN distances
59: // compare as outside and obey the same count. Overflow is therefore
60: // unreachable; the guard below still refuses (and counts) instead of writing
61: // out of bounds or truncating silently.
62: // ---------------------------------------------------------------------------
63: [[nodiscard]] constexpr usize clipOutputBound(usize n) noexcept { return n + n / 2u; }
64: constexpr usize kMaxClipVertices = clipOutputBound(clipOutputBound(clipOutputBound(clipOutputBound(4u))));
65: static_assert(kMaxClipVertices == 19u, "4 incident vertices clipped by 4 side planes");
66:
67: std::atomic<u64> g_clipCapacityOverflows{0};
68:
69: struct ClipPolygon {
70:     std::array<math::Vec3, kMaxClipVertices> v{};
71:     usize count{0};
72:
73:     [[nodiscard]] bool push(const math::Vec3& p) noexcept {
74:         if (count >= kMaxClipVertices) {
75:             g_clipCapacityOverflows.fetch_add(1u, std::memory_order_relaxed);
76:             return false;
77:         }
78:         v[count++] = p;
79:         return true;
80:     }
81: };
82:
```

## engine/src/physics/Narrowphase.cpp:365

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/physics/Narrowphase.cpp#L365)

```text
365: bool collideBoxBox(
366:     const RigidBody& a,
367:     const RigidBody& b,
368:     const math::Vec3& worldGravity,
369:     ContactManifold& outManifold) noexcept {
370:
371:     const math::Mat3 rotA = math::Mat3::fromQuat(a.rotation);
372:     const math::Mat3 rotB = math::Mat3::fromQuat(b.rotation);
373:
374:     const std::array<math::Vec3, 3> uA = {rotA.column(0), rotA.column(1), rotA.column(2)};
375:     const std::array<math::Vec3, 3> uB = {rotB.column(0), rotB.column(1), rotB.column(2)};
376:     const math::Vec3 eA                = a.collider.halfExtents;
377:     const math::Vec3 eB                = b.collider.halfExtents;
378:     const math::Vec3 d                 = b.position - a.position;
379:
380:     enum class AxisCategory { FaceA, FaceB, EdgeEdge };
381:
382:     // Separating-axis test. Arithmetic, operand order and comparisons are those
383:     // of the v0.2 implementation, so every penetration and the selected axis
384:     // are bit-identical (golden hashes). What changed is the amount of work:
385:     //   - The v0.2 code negated the axis when dot(d, axis) < 0 before
386:     //     projecting. Negation is exact, |dot(u, -n)| == |dot(u, n)| and
387:     //     |dot(d, -n)| == |dot(d, n)|, so the projections use the axis as is and
388:     //     the sign is applied only to the axis that wins. This removes a
389:     //     data-dependent branch and a second dot(d, axis) per axis.
390:     //   - dot(uA[i], uB[j]) is needed by the face tests of both boxes; the
391:     //     products commute and are added in the same x, y, z order, so one
392:     //     evaluation serves both.
393:     //   - The seam guard reuses the face penetrations instead of projecting
394:     //     the static box axes again.
395:     // Slot numbering: 0..2 face of A, 3..5 face of B, 6 + 3 i + j edge pair.
396:     f32  dotAB[3][3];   // dotAB[i][j] = dot(uB[j], uA[i]) == dot(uA[i], uB[j])
397:     f32  facePen[6];
398:     bool faceFlip[6];
399:
```

## engine/src/physics/PhysicsWorld.cpp:1729

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/physics/PhysicsWorld.cpp#L1729)

```text
1729: void PhysicsWorld::solveVelocityConstraints() {
1730:     // v0.5.1: this pass's share of the step's rolling resistance. The
1731:     // resistance used to be applied whole in every pass, so its strength
1732:     // followed velocityIterations (8 passes: half, 32: double). The step
1733:     // total is now fixed and split evenly; at the reference count the share
1734:     // is exactly the 0.035 of v0.5.0, so default behaviour is unchanged.
1735:     const f32 rollPerIteration = kRollingResistancePerPass *
1736:         (static_cast<f32>(kRollingReferencePasses) / static_cast<f32>(std::max(m_config.velocityIterations, 1u)));
1737:     for (ContactManifold& m : m_manifolds) {
1738:         RigidBody& a = m_bodies.atDense(m.indexA);
1739:         RigidBody& b = m_bodies.atDense(m.indexB);
1740:         if (a.isSleeping && b.isSleeping) {
1741:             continue;
1742:         }
1743:
1744:         // 1. Solve Normal Non-Penetration + Restitution Constraints
1745:         for (u32 i = 0; i < m.pointCount; ++i) {
1746:             ContactPoint& cp = m.points[i];
1747:
1748:             const math::Vec3 vRel =
1749:                 (b.linearVelocity + math::Vec3::cross(b.angularVelocity, cp.rB)) -
1750:                 (a.linearVelocity + math::Vec3::cross(a.angularVelocity, cp.rA));
1751:
1752:             const f32 vn    = math::Vec3::dot(vRel, m.normal);
1753:             const f32 dJn   = -cp.normalMass * (vn + cp.velocityBias);
1754:             const f32 oldJn = cp.normalImpulse;
1755:             cp.normalImpulse = std::max(oldJn + dJn, 0.0f);
1756:             if (m.normalImpulseLimit != std::numeric_limits<f32>::infinity()) {
1757:                 // Kinematic push: the points of the manifold share its budget.
1758:                 f32 others = 0.0f;
1759:                 for (u32 j = 0; j < m.pointCount; ++j) {
1760:                     others += (j != i) ? m.points[j].normalImpulse : 0.0f;
1761:                 }
1762:                 cp.normalImpulse = std::min(cp.normalImpulse, std::max(m.normalImpulseLimit - others, 0.0f));
1763:             }
1764:             const f32 applyJn = cp.normalImpulse - oldJn;
1765:
1766:             const math::Vec3 impulse = m.normal * applyJn;
1767:             if (a.hasFiniteMass() && !a.isSleeping) {
1768:                 a.linearVelocity -= impulse * a.invMass;
1769:                 if (!a.lockRotation) {
1770:                     a.angularVelocity -= a.worldInvInertia * math::Vec3::cross(cp.rA, impulse);
1771:                 }
1772:             }
1773:             if (b.hasFiniteMass() && !b.isSleeping) {
1774:                 b.linearVelocity += impulse * b.invMass;
1775:                 if (!b.lockRotation) {
1776:                     b.angularVelocity += b.worldInvInertia * math::Vec3::cross(cp.rB, impulse);
1777:                 }
1778:             }
1779:         }
1780:
1781:         // 2. Solve 2D Radial Coulomb Friction Constraints (Static -> Dynamic Cone)
1782:         for (u32 i = 0; i < m.pointCount; ++i) {
1783:             ContactPoint& cp = m.points[i];
1784:
1785:             const math::Vec3 vRel =
1786:                 (b.linearVelocity + math::Vec3::cross(b.angularVelocity, cp.rB)) -
1787:                 (a.linearVelocity + math::Vec3::cross(a.angularVelocity, cp.rA));
1788:
1789:             const f32 vt1  = math::Vec3::dot(vRel, m.tangent1);
1790:             const f32 vt2  = math::Vec3::dot(vRel, m.tangent2);
1791:             const f32 dJt1 = -cp.tangentMass1 * vt1;
1792:             const f32 dJt2 = -cp.tangentMass2 * vt2;
1793:
1794:             f32 newJt1 = cp.tangentImpulse1 + dJt1;
1795:             f32 newJt2 = cp.tangentImpulse2 + dJt2;
1796:
1797:             const f32 mag        = std::sqrt(newJt1 * newJt1 + newJt2 * newJt2);
1798:             const f32 maxStatic  = m.materialProps.staticFriction * cp.normalImpulse;
1799:             const f32 maxDynamic = m.materialProps.dynamicFriction * cp.normalImpulse;
1800:
1801:             if (mag > maxStatic && mag > 1.0e-8f) {
1802:                 const f32 scale = maxDynamic / mag;
1803:                 newJt1 *= scale;
1804:                 newJt2 *= scale;
1805:             }
1806:
1807:             const f32 applyJt1 = newJt1 - cp.tangentImpulse1;
1808:             const f32 applyJt2 = newJt2 - cp.tangentImpulse2;
1809:             cp.tangentImpulse1 = newJt1;
1810:             cp.tangentImpulse2 = newJt2;
1811:
1812:             const math::Vec3 frictionImpulse = m.tangent1 * applyJt1 + m.tangent2 * applyJt2;
1813:             if (a.hasFiniteMass() && !a.isSleeping) {
1814:                 a.linearVelocity -= frictionImpulse * a.invMass;
1815:                 if (!a.lockRotation) {
1816:                     a.angularVelocity -= a.worldInvInertia * math::Vec3::cross(cp.rA, frictionImpulse);
1817:                 }
1818:             }
1819:             if (b.hasFiniteMass() && !b.isSleeping) {
1820:                 b.linearVelocity += frictionImpulse * b.invMass;
1821:                 if (!b.lockRotation) {
1822:                     b.angularVelocity += b.worldInvInertia * math::Vec3::cross(cp.rB, frictionImpulse);
1823:                 }
1824:             }
1825:
```

## engine/src/motion/CharacterController.cpp:319

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/motion/CharacterController.cpp#L319)

```text
319: // ---------------------------------------------------------------------------
320: // Queries
321: // ---------------------------------------------------------------------------
322: // First body the capsule meets along `direction`. Built on the v0.4 queries
323: // (broadphase overlapAabb + the exact SpatialQuery::castCapsule predicate)
324: // rather than PhysicsWorld::capsuleCast because a character rests against
325: // surfaces all the time: a body it already touches must block motion into it
326: // and be ignored for motion along or away from it, per body.
327: bool CharacterController::sweep(const Capsule& capsule, const Vec3& direction, f32 maxDistance, SweepHit& out,
328:                                 BodyHandle ignore, u8 bodyTypes, std::span<const BodyHandle> alsoIgnore) const {
329:     out = SweepHit{};
330:     ++m_sweepCount;
331:     if (!(maxDistance >= 0.0f) || !std::isfinite(maxDistance) || !isFinite(direction) || !isFinite(capsule.pointA)) {
332:         return false;
333:     }
334:     AABB box          = capsule.bounds();
335:     const Vec3 travel = direction * maxDistance;
336:     box.min.x += std::min(travel.x, 0.0f);
337:     box.min.y += std::min(travel.y, 0.0f);
338:     box.min.z += std::min(travel.z, 0.0f);
339:     box.max.x += std::max(travel.x, 0.0f);
340:     box.max.y += std::max(travel.y, 0.0f);
341:     box.max.z += std::max(travel.z, 0.0f);
342:     box = box.expanded(0.01f);
343:
344:     QueryFilter filter = queryFilter(bodyTypes);
345:     filter.ignoreBody  = ignore;
346:     m_world->overlapAabb(box, m_scratch, filter);
347:
348:     f32 best     = maxDistance;
349:     f32 bestInto = 0.0f;
350:     for (const BodyHandle handle : m_scratch) {
351:         const RigidBody* body = m_world->getBody(handle);
352:         if (body == nullptr || std::find(alsoIgnore.begin(), alsoIgnore.end(), handle) != alsoIgnore.end()) {
353:             continue;
354:         }
355:         ShapeCastHit cast{};
356:         if (!SpatialQuery::castCapsule(*body, capsule, direction, best, cast)) {
357:             continue;
358:         }
359:         const f32 into = -Vec3::dot(direction, cast.normal);
360:         if (cast.distance <= 0.0f) {
361:             // Touching or overlapping before moving. The body is convex, so
362:             // moving along or away from the contact normal cannot hit it.
363:             const SpatialQuery::ClosestPoints cp = SpatialQuery::closestSegmentBody(*body, capsule.pointA, capsule.pointB);
364:             if (!cp.normalValid) {
365:                 continue; // the axis is inside the body: depenetrate() deals with it, never trap the character
366:             }
367:             if (into <= 1.0e-3f) {
368:                 continue;
369:             }
370:         }
371:         if (!out.hit || cast.distance < out.distance || (cast.distance == out.distance && into > bestInto)) {
```

## engine/src/core/Profiler.cpp:19

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/core/Profiler.cpp#L19)

```text
19: enum class BankState : u8 { Free, Writing, Published };
20: struct Bank {
21:     std::atomic<BankState> state{BankState::Free};
22:     std::atomic<u64> epoch{0};
23:     std::array<RawZone, kProfileZoneCount> zones{};
24: };
25: struct Producer {
26:     u64 generation{0};
27:     bool reserved{false}; // registry mutex only
28:     std::atomic<bool> active{false};
29:     std::atomic<u64> writingEpoch{0};
30:     std::array<Bank, CpuProfiler::kBanksPerProducer> banks{};
31: };
32: struct Frame {
33:     CpuFrameProfile profile{};
34:     std::array<std::array<u64, CpuProfiler::kMaxProducers>, kProfileZoneCount> contributors{};
35:     bool closed{false};
36: };
37: // Scopes lost in one retained epoch (v0.5.1). Producers add without the
38: // registry mutex; the coordinator re-tags the cell when the history slot is
```

## engine/src/core/Profiler.cpp:95

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/core/Profiler.cpp#L95)

```text
95:         if (depth) return false;
96:         if (writing) {
97:             writing->state.store(BankState::Published, std::memory_order_release);
98:             writing = nullptr;
99:         }
100:         if (producer) producer->writingEpoch.store(0, std::memory_order_release);
101:         return true;
102:     }
103:     Bank* acquire(u64 epoch) noexcept {
104:         if (!producer || !epoch) return nullptr;
105:         if (writing && writing->epoch != epoch) publish();
106:         if (writing) return writing;
107:         producer->writingEpoch.store(epoch, std::memory_order_release);
108:         for (auto& b : producer->banks) {
109:             // Sole producer, only consumer can change Published -> Free.
110:             if (b.state.load(std::memory_order_acquire) == BankState::Free) {
111:                 b.state.store(BankState::Writing, std::memory_order_relaxed);
112:                 b.epoch = epoch;
113:                 b.zones = {};
114:                 writing = &b;
115:                 return writing;
116:             }
117:         }
118:         return nullptr; // drop newest, never overwrite unacknowledged data
```

## engine/src/core/MemoryStats.cpp:1

[Arquivo fixado](https://github.com/Caayu/agi-engine/blob/76d22e13d03dd62ab25d2718c19fbb1722028253/engine/src/core/MemoryStats.cpp#L1)

```text
1: #include "agi/core/MemoryStats.hpp"
2: #include <atomic>
3:
4: namespace agi {
5:
6: namespace {
7:
8: struct alignas(64) AtomicMemoryCounters {
9:     std::atomic<u64> totalAllocations{0};
10:     std::atomic<u64> totalDeallocations{0};
11:     std::atomic<u64> totalBytesAllocated{0};
12:     std::atomic<u64> totalBytesFreed{0};
13:     std::atomic<u64> liveBytes{0};
14:     std::atomic<u64> peakLiveBytes{0};
15:     u64              cacheLinePadding[2]{};
16: };
17:
18: // Zero-initialized static storage (constinit) so allocation hooks are safe
19: // before dynamic initializers run and after static destructors complete.
20: constinit AtomicMemoryCounters g_counters{};
21: constinit CpuMemorySnapshot    g_frameBaseline{};
22: constinit CpuFrameMemoryStats  g_lastFrameStats{};
23:
24: } // namespace
25:
26: void MemoryTracker::recordAllocation(usize bytes) noexcept {
27: #if AGI_ENABLE_PROFILING
28:     g_counters.totalAllocations.fetch_add(1u, std::memory_order_relaxed);
29:     g_counters.totalBytesAllocated.fetch_add(static_cast<u64>(bytes), std::memory_order_relaxed);
30:     const u64 newLive = g_counters.liveBytes.fetch_add(static_cast<u64>(bytes), std::memory_order_relaxed) +
31:                         static_cast<u64>(bytes);
32:
33:     u64 prevPeak = g_counters.peakLiveBytes.load(std::memory_order_relaxed);
34:     while (newLive > prevPeak &&
35:            !g_counters.peakLiveBytes.compare_exchange_weak(
36:                prevPeak, newLive, std::memory_order_relaxed, std::memory_order_relaxed)) {
37:     }
38: #else
39:     (void)bytes;
40: #endif
41: }
42:
43: void MemoryTracker::recordDeallocation(usize bytes) noexcept {
44: #if AGI_ENABLE_PROFILING
45:     g_counters.totalDeallocations.fetch_add(1u, std::memory_order_relaxed);
46:     g_counters.totalBytesFreed.fetch_add(static_cast<u64>(bytes), std::memory_order_relaxed);
47:
48:     const auto subBytes = static_cast<u64>(bytes);
49:     u64 currentLive = g_counters.liveBytes.load(std::memory_order_relaxed);
50:     for (;;) {
51:         const u64 nextLive = (currentLive >= subBytes) ? (currentLive - subBytes) : 0u;
52:         if (g_counters.liveBytes.compare_exchange_weak(
53:                 currentLive, nextLive, std::memory_order_relaxed, std::memory_order_relaxed)) {
54:             break;
55:         }
56:     }
57: #else
58:     (void)bytes;
59: #endif
60: }
61:
62: CpuMemorySnapshot MemoryTracker::captureSnapshot() noexcept {
63: #if AGI_ENABLE_PROFILING
64:     return CpuMemorySnapshot{
65:         .totalAllocations    = g_counters.totalAllocations.load(std::memory_order_relaxed),
66:         .totalDeallocations  = g_counters.totalDeallocations.load(std::memory_order_relaxed),
67:         .totalBytesAllocated = g_counters.totalBytesAllocated.load(std::memory_order_relaxed),
68:         .totalBytesFreed      = g_counters.totalBytesFreed.load(std::memory_order_relaxed),
69:         .liveBytes           = g_counters.liveBytes.load(std::memory_order_relaxed),
70:         .peakLiveBytes       = g_counters.peakLiveBytes.load(std::memory_order_relaxed)
71:     };
72: #else
73:     return {};
74: #endif
75: }
76:
77: CpuMemoryDelta MemoryTracker::diff(const CpuMemorySnapshot& before, const CpuMemorySnapshot& after) noexcept {
78:     return CpuMemoryDelta{
79:         .allocations    = (after.totalAllocations >= before.totalAllocations)
80:                             ? (after.totalAllocations - before.totalAllocations) : 0u,
81:         .deallocations  = (after.totalDeallocations >= before.totalDeallocations)
82:                             ? (after.totalDeallocations - before.totalDeallocations) : 0u,
83:         .bytesAllocated = (after.totalBytesAllocated >= before.totalBytesAllocated)
84:                             ? (after.totalBytesAllocated - before.totalBytesAllocated) : 0u,
85:         .bytesFreed     = (after.totalBytesFreed >= before.totalBytesFreed)
```

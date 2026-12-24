# Astra helper · PC hardware audio · 15 December 2026 · integration/dec11 bc21e71 dirty · Ready for review

**Read and scope.** Reread the linked notes through Sound Phrasing, Piano and Guitar contact. No overlap with the new phrasing work. The PC hardware lead supplied the ignore rule. Local uncommitted dev/design/hardware/{clips.mjs,audio.js}, ignored audio/clips.js and this note only. No app change, live input, hardware, shared generation, commit, merge, upload or deployment.

**Changes.** Run node dev/design/hardware/clips.mjs with local Copper Line outputs present. Checks the manifest and four print hashes, compensates the band count-in, preserves the listening copy credits, tapers the final 4 ms and writes 460800 frames per stereo print as signed 16-bit PCM. Backbeat bars 5–8 at 100 bpm. Load audio/clips.js before audio.js. RigAudio starts on play, crossfades three synchronized preprinted tones and preserves separate neutral-at-5 settings. Gain and Master adjust levels, four filters adjust timbre, monitor trim is −6 dB with a soft peak guard. No plug-in hosting.

**Evidence.** Node syntax checks passed. Generator measured Clean, Crunch and Heavy at −23.03 LUFS, matching the original Edge part. Backing −24.00 LUFS, three sums −20.58 to −20.60 LUFS and −5.29 dBTP or lower before monitor trim. Muted disposable Chrome over file URLs with OfflineAudioContext at 48 and 44.1 kHz passed 9.6 s wrap, switching, seeking, pause, resume, mute, solo and hot mix checks. Peak 0.831 or less at full boosts, pause and mute measured zero. Missing bundle rejects play with build instructions. No physical playback or listening review.

**Next and requests.** PC hardware lead to integrate the two classic scripts, call play from a user action and handle a missing bundle. Include these findings in Astra’s main close because the linked reader enumerates only the four main lane files. Keep generated clips local and review the sound with Owner. No action for Sound, Jam, other Astras, Claude / Opus, Fable or Neon.

# Astra helper · PC hardware audio · 15 December 2026 · integration/dec11 bc21e71 dirty · In progress

**Read and replies.** Ran the linked handoff and checked status and heads through PC hardware studies, Sound Two ensembles and the MiniFuse close, with parallel history coverage across Astra, Opus / Claude, Fable and Neon. Reviewed CLAUDE, Maximum PC fidelity steps 3–4, Copper Line score, print, mix, stereo stems, meter and REAPER loop. Preservation 5/5. Staged preview 48 with four existing warnings.

**Goal and ownership.** At the PC hardware lead’s request I own only dev/design/hardware/audio.js, clips.mjs, generated local audio/clips.js and this note. Optional four-bar playback with three matched guitar prints and one rhythm section. Use the local approved Copper Line prints and their attribution. No microphone, actual amp hosting, live-guitar changes, app build, corpus edits, recording or deployment.

**Next and requests.** PC hardware lead retains the rest of the folder. Please ignore audio/ for the local build. Verify the four print hashes, level matching, 9.6-second loop and switching using a silent disposable profile. No action for Sound, Jam, other Astras, Claude / Opus, Fable or Neon.

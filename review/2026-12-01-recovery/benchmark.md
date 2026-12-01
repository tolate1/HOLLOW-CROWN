# Stage 2 — verified recovery, 0.36a
Verified source commit: 0a3c0072262aa8b7a42f46c8ab950599a5d4e4a8. Run 46664548604, all four Godot jobs success. Browser/model run 46664548896 success.
- Native: actual Godot screenshots, six per size, 1280×800 / 1440×900 / 1920×1080, physical PNG validation passed. Artifact 15495438501.
- Windows export: artifact 15496627826, 71,692,663 bytes. Windows packaged headless launch artifact 15497640703, schema 23, 46 battle ticks, empty stderr. Not a Windows graphical test.
- Simulation: 6,191 political/family checks; 171 assertions/21 combat scenarios across 7 save schemas; 572 .NET checks/88 cases/69 legacy mutators. Local extra bundle audit 124 checks/4 seeds on downloaded generated content artifact 15495728023.
- Audio assets: nine non-silent source WAV files (peak -6.1 to -2.4 dBFS), five runtime cue events. Actual audio driver dummy; output audibility N/A. No physical device validation.
- Visual: prior 2.6/10 remains. Actual new images differ mainly in summary/sidebar information, no significant art improvement. Map 2, district 2, materials 3, combat actors 4, composition 4, lighting 2, palette 3, HUD 2, menus 2, hierarchy 2. Motion, particles, audio, performance N/A.
- Prior failure root cause unconfirmed, now recovered in verified run.
- Stage 2 technical gate passed for verified commit; AAA FAIL. Stage 3 begins with scene/controller boundaries and regression coverage. No gameplay or rendering code altered by this evidence commit.

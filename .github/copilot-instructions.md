<!-- Voice Style Transformation App - Custom Instructions -->

This is a voice transformation application using TensorFlow.js and Web Audio API.

Key technologies:
- TensorFlow.js for audio feature extraction
- Web Audio API for real-time voice processing
- Tone.js for audio synthesis
- HTML5 Canvas for visualization

The app analyzes user voice input and transforms it according to 5 voice style presets:
1. Deep/Heavy voice (low pitch, slow speed, bass boost)
2. High/Thin voice (high pitch, increased speed)
3. Soft/Smooth voice (balanced volume, noise reduction)
4. Robotic voice (auto-tune + distortion effects)
5. Energetic/Fast speech (increased speed)

Project structure:
- index.html: Main UI
- css/style.css: Styling
- js/app.js: Main application logic
- js/audioProcessor.js: Web Audio API wrapper
- js/voiceAnalyzer.js: TensorFlow.js voice analysis
- js/voiceTransformer.js: Voice transformation logic
- js/stylePresets.js: Voice style configurations

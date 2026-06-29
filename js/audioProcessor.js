// Audio Processor - Web Audio API Wrapper

export class AudioProcessor {
    constructor() {
        this.audioContext = null;
        this.mediaStream = null;
        this.analyser = null;
        this.audioData = null;
        this.isRecording = false;
        this.recordedChunks = [];
        this.mediaRecorder = null;
        this.source = null;
        this.processors = [];
        
        // Audio processing nodes
        this.gainNode = null;
        this.bassBoostFilter = null;
        this.distortionNode = null;
        this.convolver = null;
        this.compressor = null;
    }

    async init() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            // Ses kaynağını al
            this.mediaStream = await navigator.mediaDevices.getUserMedia({ 
                audio: {
                    echoCancellation: true,
                    noiseSuppression: true,
                    autoGainControl: false
                }
            });

            this.source = this.audioContext.createMediaStreamSource(this.mediaStream);
            
            // Analyser oluştur
            this.analyser = this.audioContext.createAnalyser();
            this.analyser.fftSize = 2048;
            this.analyser.smoothingTimeConstant = 0.85;

            // Processing nodes oluştur
            this.createProcessingNodes();

            // Node'ları bağla
            this.source.connect(this.gainNode);
            this.gainNode.connect(this.bassBoostFilter);
            this.bassBoostFilter.connect(this.compressor);
            this.compressor.connect(this.distortionNode);
            this.distortionNode.connect(this.analyser);
            this.distortionNode.connect(this.audioContext.destination);

            // MediaRecorder oluştur
            this.mediaRecorder = new MediaRecorder(this.mediaStream);
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordedChunks.push(event.data);
                }
            };

            return true;
        } catch (error) {
            console.error('Audio initialization error:', error);
            return false;
        }
    }

    createProcessingNodes() {
        // Gain Node (Volume)
        this.gainNode = this.audioContext.createGain();
        this.gainNode.gain.value = 1;

        // Bass Boost Filter (Low Pass)
        this.bassBoostFilter = this.audioContext.createBiquadFilter();
        this.bassBoostFilter.type = 'peaking';
        this.bassBoostFilter.frequency.value = 100;
        this.bassBoostFilter.gain.value = 0;
        this.bassBoostFilter.Q.value = 0.5;

        // Distortion (WaveShaper)
        this.distortionNode = this.audioContext.createWaveShaper();
        this.distortionNode.curve = this.makeDistortionCurve(0);
        this.distortionNode.oversample = '4x';

        // Compressor
        this.compressor = this.audioContext.createDynamicsCompressor();
        this.compressor.threshold.value = -24;
        this.compressor.knee.value = 30;
        this.compressor.ratio.value = 12;
        this.compressor.attack.value = 0.003;
        this.compressor.release.value = 0.25;
    }

    makeDistortionCurve(amount) {
        const samples = 44100;
        const curve = new Float32Array(samples);
        const deg = Math.PI / 180;

        for (let i = 0; i < samples; i++) {
            const x = (i * 2) / samples - 1;
            curve[i] = ((3 + amount) * x * 20 * deg) / 
                      (Math.PI + amount * Math.abs(x));
        }

        return curve;
    }

    startRecording() {
        if (this.mediaRecorder && this.audioContext.state === 'running') {
            this.recordedChunks = [];
            this.mediaRecorder.start();
            this.isRecording = true;
            return true;
        }
        return false;
    }

    stopRecording() {
        if (this.mediaRecorder && this.isRecording) {
            this.mediaRecorder.stop();
            this.isRecording = false;
            return true;
        }
        return false;
    }

    getRecordedAudio() {
        const blob = new Blob(this.recordedChunks, { type: 'audio/webm' });
        return blob;
    }

    getAudioData() {
        const dataArray = new Uint8Array(this.analyser.frequencyBinCount);
        this.analyser.getByteFrequencyData(dataArray);
        return dataArray;
    }

    getWaveformData() {
        const dataArray = new Uint8Array(this.analyser.fftSize);
        this.analyser.getByteTimeDomainData(dataArray);
        return dataArray;
    }

    applyEffect(effectName, value) {
        switch (effectName) {
            case 'volume':
                this.gainNode.gain.setValueAtTime(value, this.audioContext.currentTime);
                break;
            case 'bassBoost':
                this.bassBoostFilter.gain.setValueAtTime(value, this.audioContext.currentTime);
                break;
            case 'distortion':
                this.distortionNode.curve = this.makeDistortionCurve(value);
                break;
            case 'compression':
                this.compressor.ratio.setValueAtTime(value, this.audioContext.currentTime);
                break;
        }
    }

    async stop() {
        if (this.mediaStream) {
            this.mediaStream.getTracks().forEach(track => track.stop());
        }
        if (this.audioContext) {
            await this.audioContext.close();
        }
    }

    resume() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            this.audioContext.resume();
        }
    }
}

export default AudioProcessor;

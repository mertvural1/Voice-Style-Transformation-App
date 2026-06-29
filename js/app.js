// Main Application Logic

import AudioProcessor from './audioProcessor.js';
import VoiceAnalyzer from './voiceAnalyzer.js';
import VoiceTransformer from './voiceTransformer.js';
import { getAllPresets } from './stylePresets.js';

class VoiceTransformApp {
    constructor() {
        this.audioProcessor = null;
        this.voiceAnalyzer = null;
        this.voiceTransformer = null;
        
        this.selectedStyle = null;
        this.transformedAudioBuffer = null;
        this.analysisIntervalId = null;
        this.isRecording = false;
        
        // UI Elements
        this.startBtn = document.getElementById('startBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.playBtn = document.getElementById('playBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        
        this.waveformCanvas = document.getElementById('waveformCanvas');
        this.spectrumCanvas = document.getElementById('spectrumCanvas');
        
        this.statusMessage = document.getElementById('statusMessage');
        
        this.styleCards = document.querySelectorAll('.style-card');
        
        this.init();
    }

    async init() {
        try {
            this.updateStatus('İnitiyalize ediliyor...', 'processing');
            
            // Audio Processor'u başlat
            this.audioProcessor = new AudioProcessor();
            const initialized = await this.audioProcessor.init();
            
            if (!initialized) {
                this.updateStatus('Mikrofon erişimi başarısız!', 'error');
                return;
            }

            // Analyzer oluştur
            this.voiceAnalyzer = new VoiceAnalyzer(
                this.audioProcessor.analyser,
                this.audioProcessor.audioContext
            );

            // Transformer oluştur
            this.voiceTransformer = new VoiceTransformer(
                this.audioProcessor.audioContext
            );

            // Event listeners'ı ekle
            this.attachEventListeners();
            
            // Visualizer'ı başlat
            this.startVisualizer();
            
            this.updateStatus('Hazır', 'success');
        } catch (error) {
            console.error('Init error:', error);
            this.updateStatus('Başlatma hatası: ' + error.message, 'error');
        }
    }

    attachEventListeners() {
        // Kayıt butonları
        this.startBtn.addEventListener('click', () => this.startRecording());
        this.stopBtn.addEventListener('click', () => this.stopRecording());
        this.playBtn.addEventListener('click', () => this.playAudio());
        this.downloadBtn.addEventListener('click', () => this.downloadAudio());

        // Ses stili seçimi
        this.styleCards.forEach(card => {
            card.addEventListener('click', () => this.selectStyle(card));
        });

        // Ayarlar
        document.getElementById('pitchShift').addEventListener('input', (e) => {
            document.getElementById('pitchShiftValue').textContent = e.target.value;
        });

        document.getElementById('tempoMultiplier').addEventListener('input', (e) => {
            document.getElementById('tempoMultiplierValue').textContent = 
                parseFloat(e.target.value).toFixed(1);
        });

        document.getElementById('volumeControl').addEventListener('input', (e) => {
            document.getElementById('volumeControlValue').textContent = e.target.value;
        });

        document.getElementById('noiseGate').addEventListener('input', (e) => {
            document.getElementById('noiseGateValue').textContent = e.target.value;
        });
    }

    startRecording() {
        if (this.audioProcessor.startRecording()) {
            this.isRecording = true;
            this.startBtn.disabled = true;
            this.stopBtn.disabled = false;
            this.updateStatus('Kayıt yapılıyor...', 'recording');
        }
    }

    stopRecording() {
        if (this.audioProcessor.stopRecording()) {
            this.isRecording = false;
            this.startBtn.disabled = false;
            this.stopBtn.disabled = true;
            this.playBtn.disabled = false;
            this.downloadBtn.disabled = false;
            this.updateStatus('Kayıt tamamlandı', 'success');
            
            // Transformation'ı otomatik olarak uygula
            if (this.selectedStyle) {
                this.applyTransformation();
            }
        }
    }

    selectStyle(card) {
        // Önceki seçimi kaldır
        this.styleCards.forEach(c => c.classList.remove('active'));
        
        // Yeni seçimi ekle
        card.classList.add('active');
        this.selectedStyle = card.dataset.style;
        
        this.updateStatus(`${card.querySelector('h3').textContent} seçildi`, 'success');
        
        // Eğer kayıt varsa transformation'ı uygula
        if (this.audioProcessor.recordedChunks.length > 0 && !this.isRecording) {
            this.applyTransformation();
        }
    }

    async applyTransformation() {
        if (!this.audioProcessor.recordedChunks.length || !this.selectedStyle) {
            this.updateStatus('Lütfen önce kaydı yapın ve stil seçin', 'error');
            return;
        }

        try {
            this.updateStatus('Transformation uygulanıyor...', 'processing');

            const audioBlob = this.audioProcessor.getRecordedAudio();

            // Parametre ayarlarını al
            const params = {
                pitchShift: parseInt(document.getElementById('pitchShift').value),
                tempoMultiplier: parseFloat(document.getElementById('tempoMultiplier').value),
                volumeBoost: (parseInt(document.getElementById('volumeControl').value) - 100) / 50,
                noiseGate: parseInt(document.getElementById('noiseGate').value)
            };

            const transformedBuffer = await this.voiceTransformer.applyTransformation(
                audioBlob,
                this.selectedStyle,
                params
            );

            if (transformedBuffer) {
                this.transformedAudioBuffer = transformedBuffer;
                this.updateStatus('Transformation tamamlandı', 'success');
            } else {
                this.updateStatus('Transformation başarısız', 'error');
            }
        } catch (error) {
            console.error('Transformation error:', error);
            this.updateStatus('Hata: ' + error.message, 'error');
        }
    }

    playAudio() {
        if (this.transformedAudioBuffer) {
            this.updateStatus('Oynatılıyor...', 'processing');
            this.voiceTransformer.playTransformedAudio(this.transformedAudioBuffer)
                .then(() => {
                    this.updateStatus('Oynatma tamamlandı', 'success');
                });
        }
    }

    downloadAudio() {
        if (this.transformedAudioBuffer) {
            try {
                // Audio Buffer'ı WAV formatına dönüştür
                const wavBlob = this.audioBufferToWav(this.transformedAudioBuffer);
                
                // Download linkini oluştur
                const url = URL.createObjectURL(wavBlob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `voice-transformed-${this.selectedStyle}-${Date.now()}.wav`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);

                this.updateStatus('İndirme başladı', 'success');
            } catch (error) {
                console.error('Download error:', error);
                this.updateStatus('İndirme hatası', 'error');
            }
        }
    }

    audioBufferToWav(audioBuffer) {
        const data = audioBuffer.getChannelData(0);
        const sampleRate = audioBuffer.sampleRate;
        const format = 1; // PCM
        const numChannels = audioBuffer.numberOfChannels;
        const length = data.length * numChannels * 2 + 36;

        const arrayBuffer = new ArrayBuffer(44 + length);
        const view = new DataView(arrayBuffer);

        // WAV header yazma
        const writeString = (offset, string) => {
            for (let i = 0; i < string.length; i++) {
                view.setUint8(offset + i, string.charCodeAt(i));
            }
        };

        writeString(0, 'RIFF');
        view.setUint32(4, 36 + length, true);
        writeString(8, 'WAVE');
        writeString(12, 'fmt ');
        view.setUint32(16, 16, true);
        view.setUint16(20, format, true);
        view.setUint16(22, numChannels, true);
        view.setUint32(24, sampleRate, true);
        view.setUint32(28, sampleRate * 2 * numChannels, true);
        view.setUint16(32, numChannels * 2, true);
        view.setUint16(34, 16, true);
        writeString(36, 'data');
        view.setUint32(40, length, true);

        // Audio data yazma
        let index = 44;
        const volume = 0.8;
        for (let i = 0; i < data.length; i++) {
            view.setInt16(index, data[i] < 0 ? data[i] * 0x8000 : data[i] * 0x7FFF, true);
            index += 2;
        }

        return new Blob([arrayBuffer], { type: 'audio/wav' });
    }

    startVisualizer() {
        const waveformCtx = this.waveformCanvas.getContext('2d');
        const spectrumCtx = this.spectrumCanvas.getContext('2d');

        const drawWaveform = () => {
            const dataArray = this.audioProcessor.getWaveformData();
            const bufferLength = dataArray.length;

            waveformCtx.fillStyle = 'rgb(200, 200, 200)';
            waveformCtx.fillRect(0, 0, this.waveformCanvas.width, this.waveformCanvas.height);

            waveformCtx.lineWidth = 2;
            waveformCtx.strokeStyle = 'rgb(99, 102, 241)';
            waveformCtx.beginPath();

            const sliceWidth = this.waveformCanvas.width * 1.0 / bufferLength;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const v = dataArray[i] / 128.0;
                const y = v * this.waveformCanvas.height / 2;

                if (i === 0) {
                    waveformCtx.moveTo(x, y);
                } else {
                    waveformCtx.lineTo(x, y);
                }

                x += sliceWidth;
            }

            waveformCtx.lineTo(this.waveformCanvas.width, this.waveformCanvas.height / 2);
            waveformCtx.stroke();
        };

        const drawSpectrum = () => {
            const dataArray = this.audioProcessor.getAudioData();
            const bufferLength = dataArray.length;

            spectrumCtx.fillStyle = 'rgb(200, 200, 200)';
            spectrumCtx.fillRect(0, 0, this.spectrumCanvas.width, this.spectrumCanvas.height);

            const barWidth = (this.spectrumCanvas.width / bufferLength) * 2.5;
            let x = 0;

            for (let i = 0; i < bufferLength; i++) {
                const barHeight = (dataArray[i] / 255) * this.spectrumCanvas.height;

                spectrumCtx.fillStyle = `hsl(${(i / bufferLength) * 360}, 100%, 50%)`;
                spectrumCtx.fillRect(x, this.spectrumCanvas.height - barHeight, barWidth, barHeight);

                x += barWidth + 1;
            }
        };

        const updateAnalysis = () => {
            const analysis = this.voiceAnalyzer.analyze();

            document.getElementById('pitchValue').textContent = 
                analysis.pitch > 0 ? `${Math.round(analysis.pitch)} Hz` : '--';
            document.getElementById('tempoValue').textContent = 
                `${analysis.tempo} BPM`;
            document.getElementById('energyValue').textContent = 
                `${Math.round(analysis.energy)} dB`;
            document.getElementById('formantValue').textContent = 
                `${Math.round(analysis.formant)} Hz`;
        };

        const animate = () => {
            drawWaveform();
            drawSpectrum();
            updateAnalysis();
            requestAnimationFrame(animate);
        };

        animate();
    }

    updateStatus(message, type = 'info') {
        this.statusMessage.textContent = message;
        this.statusMessage.className = `status-message ${type}`;
    }
}

// Uygulama başlat
document.addEventListener('DOMContentLoaded', () => {
    const app = new VoiceTransformApp();
});

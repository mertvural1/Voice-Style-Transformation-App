// Voice Analyzer - TensorFlow.js Voice Analysis

export class VoiceAnalyzer {
    constructor(analyser, audioContext) {
        this.analyser = analyser;
        this.audioContext = audioContext;
        this.sampleRate = audioContext.sampleRate;
        
        this.pitch = 0;
        this.tempo = 0;
        this.energy = 0;
        this.formant = 0;
        
        // Buffer for analysis
        this.dataArray = new Uint8Array(analyser.frequencyBinCount);
        this.timeDomainData = new Uint8Array(analyser.fftSize);
    }

    analyze() {
        // Frekans ve zaman alanı verilerini al
        this.analyser.getByteFrequencyData(this.dataArray);
        this.analyser.getByteTimeDomainData(this.timeDomainData);

        // Ses özelliklerini analiz et
        this.calculateEnergy();
        this.calculatePitch();
        this.calculateTempo();
        this.calculateFormant();

        return {
            pitch: this.pitch,
            tempo: this.tempo,
            energy: this.energy,
            formant: this.formant
        };
    }

    calculateEnergy() {
        // Ses enerjisini hesapla (dB cinsinden)
        let sum = 0;
        for (let i = 0; i < this.dataArray.length; i++) {
            const normalized = this.dataArray[i] / 255;
            sum += normalized * normalized;
        }
        
        const rms = Math.sqrt(sum / this.dataArray.length);
        this.energy = 20 * Math.log10(Math.max(rms, 0.001));
        this.energy = Math.max(-100, Math.min(0, this.energy));
    }

    calculatePitch() {
        // Pitch deteksiyonu - YIN algoritması
        const buffer = new Float32Array(this.timeDomainData.length);
        
        // Normalize et
        for (let i = 0; i < this.timeDomainData.length; i++) {
            buffer[i] = (this.timeDomainData[i] - 128) / 128;
        }

        // Autocorrelation hesapla
        const autoCorr = this.autoCorrelation(buffer);
        const period = this.findPeriod(autoCorr);

        if (period > 0) {
            this.pitch = this.sampleRate / period;
        } else {
            this.pitch = 0;
        }
    }

    autoCorrelation(buffer) {
        const result = new Float32Array(buffer.length);
        
        for (let lag = 0; lag < buffer.length; lag++) {
            let sum = 0;
            for (let i = 0; i < buffer.length - lag; i++) {
                sum += buffer[i] * buffer[i + lag];
            }
            result[lag] = sum;
        }

        return result;
    }

    findPeriod(autoCorr) {
        const minPeriod = Math.floor(this.sampleRate / 500);  // 500 Hz max
        const maxPeriod = Math.floor(this.sampleRate / 50);   // 50 Hz min

        let maxValue = 0;
        let maxLag = 0;

        for (let i = minPeriod; i < Math.min(maxPeriod, autoCorr.length); i++) {
            if (autoCorr[i] > maxValue) {
                maxValue = autoCorr[i];
                maxLag = i;
            }
        }

        return maxLag;
    }

    calculateTempo() {
        // Tempo deteksiyonu - Enerji pulse'ına dayalı
        const energy = this.calculateEnergyOverTime();
        const peaks = this.findPeaks(energy);

        if (peaks.length > 1) {
            // Ortalama pik aralığını hesapla
            let avgInterval = 0;
            for (let i = 1; i < peaks.length; i++) {
                avgInterval += peaks[i] - peaks[i - 1];
            }
            avgInterval /= (peaks.length - 1);

            // BPM'e dönüştür
            const bpm = (this.sampleRate / avgInterval) * 60;
            this.tempo = Math.round(bpm);
        } else {
            this.tempo = 0;
        }
    }

    calculateEnergyOverTime() {
        const windowSize = Math.floor(this.sampleRate / 100);  // 10ms windows
        const energy = [];

        for (let i = 0; i < this.timeDomainData.length - windowSize; i += windowSize) {
            let sum = 0;
            for (let j = 0; j < windowSize; j++) {
                const normalized = (this.timeDomainData[i + j] - 128) / 128;
                sum += normalized * normalized;
            }
            energy.push(Math.sqrt(sum / windowSize));
        }

        return energy;
    }

    findPeaks(data) {
        const peaks = [];
        const threshold = (Math.max(...data) - Math.min(...data)) * 0.6 + Math.min(...data);

        for (let i = 1; i < data.length - 1; i++) {
            if (data[i] > data[i - 1] && data[i] > data[i + 1] && data[i] > threshold) {
                peaks.push(i);
            }
        }

        return peaks;
    }

    calculateFormant() {
        // Formant deteksiyonu - Frekans alanında pik bulma
        // İlk formant genellikle 500-1000 Hz aralığında
        const lowBin = Math.floor((500 * this.analyser.frequencyBinCount) / (this.sampleRate / 2));
        const highBin = Math.floor((2000 * this.analyser.frequencyBinCount) / (this.sampleRate / 2));

        let maxValue = 0;
        let maxBin = 0;

        for (let i = lowBin; i < highBin; i++) {
            if (this.dataArray[i] > maxValue) {
                maxValue = this.dataArray[i];
                maxBin = i;
            }
        }

        // Bin'den Hz'e dönüştür
        this.formant = (maxBin * this.sampleRate / 2) / this.analyser.frequencyBinCount;
    }

    getPitchHz() {
        return this.pitch;
    }

    getPitchName() {
        // MIDI note'a dönüştür
        if (this.pitch <= 0) return '--';

        const noteNumber = 12 * Math.log2(this.pitch / 440) + 69;
        const notes = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const octave = Math.floor(noteNumber / 12);
        const note = notes[Math.round(noteNumber) % 12];

        return `${note}${octave}`;
    }

    getTempoSync() {
        return Math.round(this.tempo);
    }

    getEnergyDb() {
        return Math.round(this.energy);
    }

    getFormantHz() {
        return Math.round(this.formant);
    }
}

export default VoiceAnalyzer;

// Voice Transformer - Audio Transformation Engine

import { getPreset } from './stylePresets.js';

export class VoiceTransformer {
    constructor(audioContext) {
        this.audioContext = audioContext;
        this.source = null;
        this.pitchShifter = null;
        this.tempoMultiplier = 1;
        this.audioBuffer = null;
        this.playbackRate = 1;
        
        // Tone.js Synth oluştur
        this.synth = null;
        this.initToneJs();
    }

    initToneJs() {
        // Tone.js başlatılması (script'ten sonra kullanılacak)
        if (typeof Tone !== 'undefined') {
            Tone.start();
        }
    }

    async applyTransformation(audioBlob, styleName, parameters = {}) {
        try {
            // Ses stilini al
            const preset = getPreset(styleName);
            if (!preset) {
                console.error('Style not found:', styleName);
                return null;
            }

            // Parametreleri birleştir
            const transformParams = {
                ...preset,
                ...parameters
            };

            // Ses dosyasını audio buffer'a dönüştür
            const arrayBuffer = await audioBlob.arrayBuffer();
            this.audioBuffer = await this.audioContext.decodeAudioData(arrayBuffer);

            // Transformation'ları uygula
            const transformedBuffer = this.transformAudioBuffer(this.audioBuffer, transformParams);

            return transformedBuffer;
        } catch (error) {
            console.error('Transformation error:', error);
            return null;
        }
    }

    transformAudioBuffer(buffer, params) {
        const newBuffer = this.audioContext.createBuffer(
            buffer.numberOfChannels,
            Math.floor(buffer.length * (1 / params.tempoMultiplier)),
            buffer.sampleRate
        );

        const originalData = buffer.getChannelData(0);
        const newData = newBuffer.getChannelData(0);

        // Tempo değişikliğini uygula
        const timeStretched = this.timeStretch(originalData, params.tempoMultiplier);

        // Pitch shift'i uygula
        const pitchShifted = this.pitchShift(timeStretched, params.pitchShift);

        // Effects'i uygula
        let processed = pitchShifted;

        if (params.autoTune > 0) {
            processed = this.applyAutoTune(processed, params.autoTune);
        }

        if (params.bitCrusher > 0) {
            processed = this.applyBitCrusher(processed, params.bitCrusher);
        }

        if (params.distortion > 0) {
            processed = this.applyDistortion(processed, params.distortion);
        }

        if (params.reverb > 0) {
            processed = this.applyReverb(processed, params.reverb);
        }

        if (params.noiseGate !== undefined && params.noiseGate > -80) {
            processed = this.applyNoiseGate(processed, params.noiseGate);
        }

        if (params.bassBoost !== 0) {
            processed = this.applyBassBoost(processed, params.bassBoost);
        }

        if (params.compression > 0) {
            processed = this.applyCompression(processed, params.compression);
        }

        // Volume'u ayarla
        const volumeScale = Math.pow(10, params.volumeBoost / 20);

        for (let i = 0; i < Math.min(processed.length, newData.length); i++) {
            newData[i] = processed[i] * volumeScale;
        }

        return newBuffer;
    }

    timeStretch(data, multiplier) {
        if (multiplier === 1) return data;

        const newLength = Math.floor(data.length * (1 / multiplier));
        const result = new Float32Array(newLength);

        for (let i = 0; i < newLength; i++) {
            const position = i * multiplier;
            const index = Math.floor(position);
            const fraction = position - index;

            if (index + 1 < data.length) {
                // Linear interpolation
                result[i] = data[index] * (1 - fraction) + data[index + 1] * fraction;
            } else {
                result[i] = data[index] || 0;
            }
        }

        return result;
    }

    pitchShift(data, cents) {
        if (cents === 0) return data;

        // Pitch shift semitone cinsinden
        const semitones = cents / 100;
        const ratio = Math.pow(2, semitones / 12);

        // Resample
        const newLength = Math.floor(data.length / ratio);
        const result = new Float32Array(newLength);

        for (let i = 0; i < newLength; i++) {
            const position = i * ratio;
            const index = Math.floor(position);
            const fraction = position - index;

            if (index + 1 < data.length) {
                result[i] = data[index] * (1 - fraction) + data[index + 1] * fraction;
            } else {
                result[i] = data[index] || 0;
            }
        }

        return result;
    }

    applyDistortion(data, amount) {
        const result = new Float32Array(data.length);
        const gain = 1 + amount * 50;

        for (let i = 0; i < data.length; i++) {
            let sample = data[i] * gain;

            // Soft clipping
            if (sample > 1) {
                sample = (2 / 3) * (1 - Math.pow(1 - sample, 2));
            } else if (sample < -1) {
                sample = -(2 / 3) * (1 - Math.pow(1 + sample, 2));
            }

            result[i] = sample;
        }

        return result;
    }

    applyReverb(data, amount) {
        const result = new Float32Array(data.length);
        const delayTime = Math.floor(this.audioContext.sampleRate * 0.05 * amount);

        for (let i = 0; i < data.length; i++) {
            let sample = data[i];

            if (i >= delayTime) {
                sample += data[i - delayTime] * 0.4 * amount;
            }

            result[i] = sample;
        }

        return result;
    }

    applyAutoTune(data, strength) {
        const result = new Float32Array(data.length);
        const quantizationLevels = Math.max(8, Math.min(64, Math.round(strength * 64)));
        const step = 2 / quantizationLevels;
        let heldSample = 0;
        const sampleHold = Math.max(1, Math.floor(10 - strength * 8));

        for (let i = 0; i < data.length; i++) {
            const sample = data[i];

            if (i % sampleHold === 0) {
                const quantized = Math.round(sample / step) * step;
                heldSample = sample * (1 - strength) + quantized * strength;
            }

            result[i] = heldSample;
        }

        return result;
    }

    applyBitCrusher(data, bitDepth) {
        const result = new Float32Array(data.length);
        const levels = Math.pow(2, Math.max(1, Math.min(16, Math.round(bitDepth))));

        for (let i = 0; i < data.length; i++) {
            const sample = data[i];
            result[i] = Math.round(sample * levels) / levels;
        }

        return result;
    }

    applyNoiseGate(data, thresholdDb) {
        const result = new Float32Array(data.length);
        const threshold = Math.pow(10, thresholdDb / 20);

        for (let i = 0; i < data.length; i++) {
            result[i] = Math.abs(data[i]) < threshold ? 0 : data[i];
        }

        return result;
    }

    applyBassBoost(data, boost) {
        const result = new Float32Array(data.length);
        const boostedGain = Math.pow(10, boost / 20);

        // Basit low-pass filter simulation
        let lastSample = 0;
        const alpha = 0.1;

        for (let i = 0; i < data.length; i++) {
            lastSample = lastSample * (1 - alpha) + data[i] * alpha;
            result[i] = data[i] + (lastSample - data[i]) * 0.3 * boostedGain;
        }

        return result;
    }

    applyCompression(data, ratio) {
        const result = new Float32Array(data.length);
        const threshold = 0.6;
        const makeup = Math.pow(10, (ratio * 0.5) / 20);

        for (let i = 0; i < data.length; i++) {
            let sample = data[i];

            if (Math.abs(sample) > threshold) {
                const excess = Math.abs(sample) - threshold;
                sample = Math.sign(sample) * (threshold + excess / ratio);
            }

            result[i] = sample * makeup;
        }

        return result;
    }

    async playTransformedAudio(audioBuffer) {
        try {
            const source = this.audioContext.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(this.audioContext.destination);
            source.start(0);

            return new Promise((resolve) => {
                source.onended = resolve;
            });
        } catch (error) {
            console.error('Playback error:', error);
        }
    }

    stopPlayback() {
        if (this.source) {
            try {
                this.source.stop();
            } catch (error) {
                console.error('Stop error:', error);
            }
        }
    }
}

export default VoiceTransformer;

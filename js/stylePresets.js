// Voice Style Presets Configuration

export const stylePresets = {
    deep: {
        name: 'Derin Ses',
        icon: '🔵',
        description: 'Ağır ve kalın ses',
        pitchShift: -1200,      // -1 oktav aşağı
        tempoMultiplier: 0.8,   // %80 hız
        bassBoost: 12,          // 12 dB bass boost
        volumeBoost: -3,        // -3 dB volume
        distortion: 0.1,        // %10 distortion
        reverb: 0.3             // %30 reverb
    },
    
    high: {
        name: 'İnce Ses',
        icon: '🟣',
        description: 'Yüksek ve keskin ses',
        pitchShift: 1200,       // +1 oktav yukarı
        tempoMultiplier: 1.3,   // %130 hız
        bassBoost: -8,          // -8 dB bass (bass azalt)
        volumeBoost: 2,         // +2 dB volume
        distortion: 0.05,
        reverb: 0.1
    },
    
    soft: {
        name: 'Yumuşak Ses',
        icon: '🟢',
        description: 'Dengeli ve yumuşak',
        pitchShift: 0,
        tempoMultiplier: 1,
        bassBoost: 0,
        volumeBoost: -2,
        distortion: 0,
        reverb: 0.4,            // Yüksek reverb
        noiseGate: -60,         // Agresif noise gate
        compression: 0.8        // Yüksek compression
    },
    
    robotic: {
        name: 'Robotik Ses',
        icon: '🔴',
        description: 'Yapay ve mekanik',
        pitchShift: 300,
        tempoMultiplier: 1,
        autoTune: 0.9,          // %90 auto-tune
        distortion: 0.6,        // Yüksek distortion
        bitCrusher: 8,          // Bit crusher effect
        noiseGate: -50,         // Arka plan gürültüsünü kes
        volumeBoost: 3,
        reverb: 0.2
    },
    
    energetic: {
        name: 'Enerjik Ses',
        icon: '🟡',
        description: 'Hızlı ve enerji dolu',
        pitchShift: 200,
        tempoMultiplier: 1.5,   // %150 hız
        bassBoost: 8,
        volumeBoost: 4,         // +4 dB
        distortion: 0.15,
        reverb: 0.15,
        compression: 0.7        // Agresif compression
    }
};

export function getPreset(styleName) {
    return stylePresets[styleName] || null;
}

export function getAllPresets() {
    return Object.keys(stylePresets).map(key => ({
        id: key,
        ...stylePresets[key]
    }));
}

/**
 * Manual Base64 decoding following coding guidelines.
 */
export const base64ToBytes = (base64: string): Uint8Array => {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
};

/**
 * Manual Base64 encoding following coding guidelines.
 */
export const bytesToBase64 = (bytes: Uint8Array): string => {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
};

/**
 * Decodes raw PCM audio bytes into an AudioBuffer.
 */
export const decodePcmToAudioBuffer = async (
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> => {
  // Use DataView to avoid alignment issues with new Int16Array(data.buffer)
  const dataView = new DataView(data.buffer, data.byteOffset, data.byteLength);
  const frameCount = (data.byteLength / 2) / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      // Int16 is 2 bytes, so offset is (i * numChannels + channel) * 2
      const byteOffset = (i * numChannels + channel) * 2;
      channelData[i] = dataView.getInt16(byteOffset, true) / 32768.0;
    }
  }
  return buffer;
};

/**
 * Creates a Blob object for Gemini Live API input following exactly the provided guidelines.
 */
export const createPcmBlob = (data: Float32Array) => {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    // Standard conversion as per guidelines
    int16[i] = data[i] * 32768;
  }
  return {
    data: bytesToBase64(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
};
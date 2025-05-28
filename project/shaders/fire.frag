#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vVertex;
varying vec3 vNormal;

uniform float timeFactor;
uniform float intensity;
uniform float waveIntensity;
uniform sampler2D uSampler;

// Função simplificada para gerar ruído
float noise(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 45.5432))) * 43758.5453);
}

void main() {
    // Calcular proporção de altura (0 na base, 1 no topo)
    float heightRatio = clamp(vVertex.y / 3.0, 0.0, 1.0);
    
    // Gerar ruído para efeitos dinâmicos
    float time = timeFactor * 0.7;
    float noise1 = noise(vec3(vVertex.x * 4.0, vVertex.y * 6.0 + time * 2.0, vVertex.z * 4.0));
    float noise2 = noise(vec3(vVertex.x * 8.0, vVertex.y * 4.0 + time * 1.5, vVertex.z * 8.0));
    float combinedNoise = (noise1 * 0.7 + noise2 * 0.3) * 0.5;
    
    // Calcular distância radial do centro
    float radialDist = length(vec2(vVertex.x, vVertex.z));
    float coreFactor = smoothstep(1.0, 0.0, radialDist);
    
    // CORES DEFINIDAS DIRETAMENTE - SEM USAR A TEXTURA
    vec4 color;
    
    // Definir cores para diferentes alturas da chama
    vec4 baseColor = vec4(0.3, 0.0, 0.5, 1.0);    // Púrpura na base
    vec4 lowColor = vec4(1.0, 0.0, 0.0, 1.0);     // Vermelho intenso
    vec4 midColor = vec4(1.0, 0.4, 0.0, 1.0);     // Laranja vibrante
    vec4 highColor = vec4(1.0, 0.8, 0.0, 1.0);    // Amarelo
    vec4 tipColor = vec4(1.0, 1.0, 0.6, 1.0);     // Amarelo claro
    
    // Misturar cores baseado na altura
    if (heightRatio < 0.2) {
        color = mix(baseColor, lowColor, heightRatio / 0.2);
    } else if (heightRatio < 0.5) {
        color = mix(lowColor, midColor, (heightRatio - 0.2) / 0.3);
    } else if (heightRatio < 0.8) {
        color = mix(midColor, highColor, (heightRatio - 0.5) / 0.3);
    } else {
        color = mix(highColor, tipColor, (heightRatio - 0.8) / 0.2);
    }
    
    // Adicionar variação baseada no ruído
    color.rgb += combinedNoise * 0.15;
    
    // Tremulação
    float flicker = 1.0 + 
                   sin(timeFactor * 8.0) * 0.15 + 
                   sin(timeFactor * 3.0) * 0.08;
    color.rgb *= flicker;
    
    // Efeito de núcleo quente
    vec3 coreColor = vec3(1.0, 0.9, 0.7) * 1.5;
    color.rgb = mix(color.rgb, coreColor, coreFactor * 0.7);
    
    // Intensidade baseada no parâmetro
    color.rgb *= (1.0 + intensity * 0.5);
    
    // Transparência - diminui nas bordas e no topo
    float alphaFactor = smoothstep(1.0, 0.0, radialDist) * 
                       (1.0 - pow(heightRatio, 1.5));
    
    // Garantir que fique bem visível
    color.a = max(alphaFactor * 0.95, 0.05);
    
    gl_FragColor = color;
}
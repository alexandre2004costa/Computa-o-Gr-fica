#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D grassSampler;
uniform sampler2D waterSampler;
uniform sampler2D maskSampler;
uniform sampler2D waterMapSampler;
uniform float time;

varying vec2 vTextureCoord;
varying vec3 vNormal;

void main() {
    if (vTextureCoord.x < 0.0 || vTextureCoord.x > 1.0 || 
        vTextureCoord.y < 0.0 || vTextureCoord.y > 1.0) {
        gl_FragColor = vec4(1.0, 0.0, 1.0, 1.0);
        return;
    }

    vec4 maskColor = texture2D(maskSampler, vTextureCoord);
    float mask = maskColor.r;

    vec4 finalColor;

    if (mask > 0.5) {
        vec4 grassColor = texture2D(grassSampler, vTextureCoord);
        finalColor = grassColor;
    } else {
        // Corrente infinita ao longo do eixo X (da esquerda para a direita)
        float flowSpeed = 0.5;
        float flow = mod(vTextureCoord.x + time * flowSpeed, 1.0);

        // Movimento ondulatório (ondas pequenas e médias)
        float wave1 = sin(18.0 * vTextureCoord.x + time * 2.0) * 0.02;
        float wave2 = cos(24.0 * vTextureCoord.y + time * 1.5) * 0.015;
        float wave3 = sin(32.0 * (vTextureCoord.x + vTextureCoord.y) + time * 2.8) * 0.012;
        float waveSum = wave1 + wave2 + wave3;

        // Distorção dinâmica pelo waterMap
        vec2 distortion = (texture2D(waterMapSampler, vec2(flow, vTextureCoord.y) * 2.0 + time * 0.15).rg - 0.5) * 0.12;

        // Coordenada final para amostrar a textura de água
        vec2 finalCoord = vec2(flow, vTextureCoord.y) + distortion + vec2(waveSum, waveSum);

        // Segunda camada para profundidade e variação
        float flow2 = mod(vTextureCoord.x + time * flowSpeed * 0.7 + 0.2, 1.0);
        float wave4 = sin(28.0 * vTextureCoord.y + time * 1.3) * 0.01;
        float wave5 = cos(21.0 * vTextureCoord.x + time * 2.5) * 0.008;
        float waveSum2 = wave4 + wave5;
        vec2 distortion2 = (texture2D(waterMapSampler, vec2(flow2, vTextureCoord.y) * 1.5 + time * 0.22).rg - 0.5) * 0.08;
        vec2 finalCoord2 = vec2(flow2, vTextureCoord.y) + distortion2 + vec2(waveSum2, waveSum2);

        vec4 water1 = texture2D(waterSampler, mod(finalCoord, 1.0));
        vec4 water2 = texture2D(waterSampler, mod(finalCoord2, 1.0));

        // Mistura e reforço da cor azul
        vec4 waterColor = mix(water1, water2, 0.6);
        waterColor.rgb = mix(waterColor.rgb, vec3(0.12, 0.45, 0.85), 0.65);

        // Reflexo com base na normal
        float reflection = max(dot(normalize(vNormal), vec3(0.0, 1.0, 0.0)), 0.0);
        reflection = pow(reflection, 2.5);
        waterColor.rgb += vec3(0.45, 0.65, 1.0) * reflection * 0.55;

        // Brilho animado (shimmering)
        float shimmerX = sin(time * 3.5 + vTextureCoord.x * 40.0) * 0.5 + 0.5;
        float shimmerY = cos(time * 2.8 + vTextureCoord.y * 33.0) * 0.5 + 0.5;
        float shimmer = shimmerX * shimmerY * 0.22;
        waterColor.rgb += vec3(shimmer * 1.0, shimmer * 1.1, shimmer * 1.2);

        finalColor = waterColor;
    }

    finalColor.a = 1.0;
    gl_FragColor = finalColor;
}

#ifdef GL_ES
precision highp float;
#endif

uniform float timeFactor; // Mudado de 'time' para 'timeFactor'
varying vec2 vTextureCoord;

void main() {
    // Atualizando para usar timeFactor em vez de time
    float intensity = 1.0 - vTextureCoord.y;
    
    vec3 baseColor = mix(
        vec3(1.0, 0.2, 0.0),
        vec3(1.0, 0.8, 0.0),
        intensity
    );
    
    float wave = sin(vTextureCoord.y * 20.0 + timeFactor * 3.0) * 0.1;
    wave += cos(vTextureCoord.x * 15.0 + timeFactor * 2.0) * 0.1;
    
    // Aplica a ondulação na cor
    vec3 finalColor = baseColor + vec3(wave * 0.2);
    
    // Ajusta a transparência baseada na altura
    float alpha = smoothstep(0.0, 0.2, intensity);
    
    gl_FragColor = vec4(finalColor, alpha);
}

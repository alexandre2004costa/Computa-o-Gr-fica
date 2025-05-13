precision highp float;

varying vec2 vTextureCoord;
varying float vHeight;
varying float vFireIntensity;
varying float vWaveDisplacement;

uniform float timeFactor;
uniform vec4 baseColor;

void main() {
    vec3 color;

    if (vHeight < 0.2) {
        color = mix(vec3(1.0, 0.95, 0.7), vec3(1.0, 0.9, 0.3), vHeight / 0.2);
    } else if (vHeight < 0.4) {
        color = mix(vec3(1.0, 0.9, 0.3), vec3(1.0, 0.6, 0.1), (vHeight - 0.2) / 0.2);
    } else if (vHeight < 0.7) {
        color = mix(vec3(1.0, 0.6, 0.1), vec3(0.9, 0.2, 0.0), (vHeight - 0.4) / 0.3);
    } else {
        color = mix(vec3(0.9, 0.2, 0.0), vec3(1.0, 0.8, 0.0), (vHeight - 0.7) / 0.3);
    }

    float flicker = 0.8 + 0.2 * sin(timeFactor * 20.0 + vHeight * 25.0 + vWaveDisplacement * 10.0);
    color *= flicker;

    vec3 dynamicColorOffset = vec3(vWaveDisplacement * 0.5, vWaveDisplacement * 0.3, 0.0);
    color = clamp(color + dynamicColorOffset, 0.0, 1.0);

    color *= 0.8 + vFireIntensity * 0.4;

    float alpha = 1.0;
    if (vHeight > 0.8) {
        alpha = 1.0 - (vHeight - 0.8) / 0.2;
    }

    gl_FragColor = vec4(color, alpha);
}

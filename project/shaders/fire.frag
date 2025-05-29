#ifdef GL_ES
precision highp float;
#endif

varying vec2 vTextureCoord;
varying vec3 vVertex;
varying vec3 vNormal;

uniform float timeFactor;
uniform float intensity;

float noise(vec3 p) {
    return fract(sin(dot(p, vec3(12.9898, 78.233, 45.5432))) * 43758.5453);
}

vec3 flameColor(float t, float timeOffset) {
    // Add a time-based oscillation to the t parameter
    t = clamp(t + sin(timeOffset * 0.5) * 0.1, 0.0, 1.0);

    vec3 red     = vec3(1.0, 0.0, 0.0);
    vec3 orange  = vec3(1.0, 0.5, 0.0);
    vec3 yellow  = vec3(1.0, 1.0, 0.0);
    vec3 darkYellow = vec3(0.8, 0.8, 0.0); 
    vec3 darkOrange = vec3(0.6, 0.3, 0.0);

    if (t < 0.85) {
        return mix(red, orange, t / 0.85);  
    } else if (t < 0.92) {
        return mix(orange, yellow, (t - 0.85) / 0.07);
    } else if (t < 0.96) {
        return mix(yellow, darkYellow, (t - 0.92) / 0.04);
    } else {
        return mix(darkYellow, darkOrange, (t - 0.96) / 0.04);
    }
}

void main() {
    float heightRatio = clamp(vVertex.y / 3.0, 0.0, 1.0);
    float radialDist = length(vVertex.xz);
    float time = timeFactor * 1.5;

    float n = noise(vec3(vVertex.x * 5.0, vVertex.y * 7.0 + time * 2.0, vVertex.z * 5.0));
    float flicker = 1.0 + sin(time * 10.0 + vVertex.x * 4.0) * 0.2;

    // Pass time to the flameColor function
    vec3 color = flameColor(heightRatio, time);
    color *= (1.8 + intensity);
    color += n * 0.1;
    color *= flicker;

    float alphaRadial = smoothstep(1.2, 0.0, radialDist);
    float alphaVertical = (1.0 - pow(heightRatio, 1.5));
    float alpha = alphaRadial * alphaVertical;
    alpha = max(alpha * 0.95, 0.05);

    gl_FragColor = vec4(color, alpha);
}

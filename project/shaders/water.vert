precision mediump float;

uniform float uTime;
uniform float uHeight;
varying float vHeight;

attribute vec3 position;
attribute vec3 normal;

uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;

vec3 displace(vec3 point) {
  vec3 p = point;
  // Simples deslocamento senoidal para simular ondas
  float wave1 = sin(p.x * 2.0 + uTime) * 0.2;
  float wave2 = cos(p.z * 3.0 + uTime * 1.5) * 0.15;
  float wave3 = sin((p.x + p.z) * 1.5 + uTime * 0.7) * 0.1;

  float height = wave1 + wave2 + wave3;

  // Limita o efeito apenas acima de certa altura, como antes
  if (p.z >= uHeight / 2.0) {
    p.y += height;
  }

  vHeight = height;
  return p;
}

vec3 orthogonal(vec3 v) {
  return normalize(abs(v.x) > abs(v.z) ? vec3(-v.y, v.x, 0.0)
  : vec3(0.0, -v.z, v.y));
}

vec3 recalcNormals(vec3 newPos, vec3 origNormal, vec3 origPos) {
  float offset = 0.001;
  vec3 tangent = orthogonal(origNormal);
  vec3 bitangent = normalize(cross(origNormal, tangent));
  vec3 neighbour1 = origPos + tangent * offset;
  vec3 neighbour2 = origPos + bitangent * offset;

  vec3 displacedNeighbour1 = displace(neighbour1);
  vec3 displacedNeighbour2 = displace(neighbour2);

  vec3 displacedTangent = displacedNeighbour1 - newPos;
  vec3 displacedBitangent = displacedNeighbour2 - newPos;

  return normalize(cross(displacedTangent, displacedBitangent));
}

void main() {
  vec3 displacedPosition = displace(position);
  // Passa vHeight explicitamente (já está feito na função displace)
  gl_Position = projectionMatrix * modelViewMatrix * vec4(displacedPosition, 1.0);
}
import { CGFobject } from '../../lib/CGF.js';

export class MyPyramid extends CGFobject {
    constructor(scene) {
        super(scene);
        this.slices = 6; 
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const alphaAng = (2 * Math.PI) / this.slices; 
        let ang = 0;

        for (let i = 0; i < this.slices; i++) {
            const nextAng = ang + alphaAng;

            const x1 = Math.cos(ang);
            const z1 = Math.sin(ang);
            const x2 = Math.cos(nextAng);
            const z2 = Math.sin(nextAng);

            this.vertices.push(0, 1, 0); // Vértice do topo (apex)
            this.vertices.push(x1, 0, z1); // Vértice base 1
            this.vertices.push(x2, 0, z2); // Vértice base 2

            const v1 = [x1, 0, z1];
            const v2 = [x2, 0, z2];
            const apex = [0, 1, 0];

            const normal = this.computeNormal(apex, v2, v1); 
            // Atenção: na normal, ordem apex -> v2 -> v1 para ficar coerente com a nova ordem dos índices.

            this.normals.push(...normal);
            this.normals.push(...normal);
            this.normals.push(...normal);

            this.texCoords.push(0.5, 0); 
            this.texCoords.push((x1 + 1) / 2, (z1 + 1) / 2); 
            this.texCoords.push((x2 + 1) / 2, (z2 + 1) / 2); 

            const baseIndex = i * 3;
            this.indices.push(baseIndex, baseIndex + 2, baseIndex + 1); // <--- Corrigido

            ang = nextAng;
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    computeNormal(v1, v2, v3) {
        const u = [
            v2[0] - v1[0],
            v2[1] - v1[1],
            v2[2] - v1[2]
        ];
        const v = [
            v3[0] - v1[0],
            v3[1] - v1[1],
            v3[2] - v1[2]
        ];

        const normal = [
            u[1] * v[2] - u[2] * v[1],
            u[2] * v[0] - u[0] * v[2],
            u[0] * v[1] - u[1] * v[0]
        ];

        const length = Math.sqrt(normal[0] ** 2 + normal[1] ** 2 + normal[2] ** 2);
        return [normal[0] / length, normal[1] / length, normal[2] / length];
    }
}

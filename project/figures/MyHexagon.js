import { CGFobject } from '../../lib/CGF.js';

export class MyHexagon extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const sides = 6;
        const angleIncrement = (2 * Math.PI) / sides;

        // Center vertex
        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, 1);
        this.texCoords.push(0.5, 0.5);

        for (let i = 0; i <= sides; i++) {
            const angle = i * angleIncrement;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push((x + 1) / 2, (y + 1) / 2);

            if (i > 0) {
                this.indices.push(0, i + 1, i); // Ordem ajustada
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
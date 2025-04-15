import { CGFobject } from '../../lib/CGF.js';

export class MyCircle extends CGFobject {
    constructor(scene, slices = 36) {
        super(scene);
        this.slices = slices;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [0, 0, 0];
        this.indices = [];
        this.normals = [0, 0, 1];
        this.texCoords = [0.5, 0.5];

        const angleInc = 2 * Math.PI / this.slices;
        
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleInc;
            const x = Math.cos(angle) * 0.5;
            const y = Math.sin(angle) * 0.5;
            
            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, 1);
            this.texCoords.push(0.5 + x, 0.5 - y);
            
            if (i < this.slices) {
                this.indices.push(0, i + 1, i + 2);
            }
        }

        this.vertices.push(0, 0, 0);
        this.normals.push(0, 0, -1);
        this.texCoords.push(0.5, 0.5);
        
        const backCenterIndex = this.slices + 2;
        
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleInc;
            const x = Math.cos(angle) * 0.5;
            const y = Math.sin(angle) * 0.5;
            
            this.vertices.push(x, y, 0);
            this.normals.push(0, 0, -1);
            this.texCoords.push(0.5 - x, 0.5 - y);
            
            if (i < this.slices) {
                this.indices.push(backCenterIndex, backCenterIndex + i + 2, backCenterIndex + i + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
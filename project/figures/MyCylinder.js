import { CGFobject } from '/../../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.normals = [];
        this.indices = [];

        const angleStep = 2 * Math.PI / this.slices;

        // Generate vertices and normals
        for (let i = 0; i <= this.slices; i++) {
            const angle = i * angleStep;
            const x = Math.cos(angle);
            const z = Math.sin(angle);

            for (let j = 0; j <= this.stacks; j++) {
                const y = j / this.stacks;
                this.vertices.push(x, y, z);
                this.normals.push(x, 0, z);
            }
        }

        // Generate indices
        for (let i = 0; i < this.slices; i++) {
            for (let j = 0; j < this.stacks; j++) {
                const current = i * (this.stacks + 1) + j;
                const next = (i + 1) * (this.stacks + 1) + j;
        
                const a = current;
                const b = current + 1;
                const c = next;
                const d = next + 1;
        
                this.indices.push(a, b, c); 
                this.indices.push(b, d, c); 
            }
        }
        

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

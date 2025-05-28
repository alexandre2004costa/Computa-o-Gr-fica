import { CGFobject } from '../../lib/CGF.js';

export class MyFlame extends CGFobject {
    constructor(scene, slices = 12, stacks = 8) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        const deltaAlpha = 2 * Math.PI / this.slices;
        const deltaHeight = 1.0 / this.stacks;

        for (let stack = 0; stack <= this.stacks; stack++) {
            const h = stack * deltaHeight;
            const radius = h * (1 - h) * 4;
            
            for (let slice = 0; slice <= this.slices; slice++) {
                const alpha = slice * deltaAlpha;
                
                const x = radius * Math.cos(alpha);
                const z = radius * Math.sin(alpha);
                const y = h * 3; 
                
                this.vertices.push(x, y, z);
                
                const nx = Math.cos(alpha);
                const nz = Math.sin(alpha);
                const ny = 0.5; 
                
                const norm = Math.sqrt(nx*nx + ny*ny + nz*nz);
                this.normals.push(nx/norm, ny/norm, nz/norm);
                
                this.texCoords.push(slice / this.slices, 1 - h);
            }
        }

        for (let stack = 0; stack < this.stacks; stack++) {
            for (let slice = 0; slice < this.slices; slice++) {
                const a = stack * (this.slices + 1) + slice;
                const b = stack * (this.slices + 1) + slice + 1;
                const c = (stack + 1) * (this.slices + 1) + slice;
                const d = (stack + 1) * (this.slices + 1) + slice + 1;
                
                this.indices.push(a, c, b);
                this.indices.push(b, c, d);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}



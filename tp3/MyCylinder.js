import { CGFobject } from '../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, slices, stacks) {
        super(scene);
        this.slices = slices;
        this.stacks = stacks;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];

        const anglePerSlice = (2 * Math.PI) / this.slices;
        const stackHeight = 1 / this.stacks;

        // Avoid duplicating vertices
        const vertexMap = new Map();

        for (let slice = 0; slice <= this.slices; slice++) {
            const angle = slice * anglePerSlice;
            const x = Math.cos(angle);
            const y = Math.sin(angle);

            for (let stack = 0; stack <= this.stacks; stack++) {
                const z = stack * stackHeight;

                const key = `${x},${y},${z}`;
                if (!vertexMap.has(key)) {
                    this.vertices.push(x, y, z);
                    // Normal perpendicular to the surface
                    this.normals.push(x, y, 0); 
                    vertexMap.set(key, this.vertices.length / 3 - 1);
                }
            }
        }

        const vertsPerStack = this.stacks + 1;
        for (let slice = 0; slice < this.slices; slice++) {
            for (let stack = 0; stack < this.stacks; stack++) {
                const current = slice * vertsPerStack + stack;
                const next = (slice + 1) * vertsPerStack + stack;

                // Square formed by the vertices of the current and next slices
                this.indices.push(current, next, current + 1);
                this.indices.push(next, next + 1, current + 1);
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

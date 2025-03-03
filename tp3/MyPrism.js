import { CGFobject } from '../lib/CGF.js';

export class MyPrism extends CGFobject {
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

        const anglePerSlice = 2 * Math.PI / this.slices;
        const stackHeight = 1 / this.stacks;

        let vertexBase = 0;

        for (let slice = 0; slice < this.slices; slice++) {
            let angle = slice * anglePerSlice;
            let x1 = Math.cos(angle);
            let y1 = Math.sin(angle);
            let x2 = Math.cos(angle + anglePerSlice);
            let y2 = Math.sin(angle + anglePerSlice);

            for (let stack = 0; stack < this.stacks; stack++) {
                let z1 = stack * stackHeight;
                let z2 = (stack + 1) * stackHeight;

                this.vertices.push(x1, y1, z1, x2, y2, z1, x1, y1, z2, x2, y2, z2);

                this.indices.push(
                    vertexBase + 2, vertexBase, vertexBase + 1,
                    vertexBase + 1, vertexBase + 3, vertexBase + 2
                );

                let normalX = Math.cos(angle + anglePerSlice / 2);
                let normalY = Math.sin(angle + anglePerSlice / 2);

                for (let i = 0; i < 4; i++) {
                    this.normals.push(normalX, normalY, 0);
                }

                vertexBase += 4;
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    
}

import { CGFobject } from '../../lib/CGF.js';

export class MySphere extends CGFobject {
    constructor(scene, options, drawInside = false) {
        super(scene);
        const { radius = 1, slices = 16, stacks = 8, inside = drawInside } = options;
        this.radius = radius;
        this.slices = slices;
        this.stacks = stacks;
        this.inside = inside ? -1 : 1;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        this.generateVertices();
        this.generateIndices();

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

    generateVertices() {
        const deltaPhi = Math.PI / this.stacks;  
        const deltaTheta = (2 * Math.PI) / this.slices;  

        for (let j = 0; j <= this.stacks; j++) {
            let phi = j * deltaPhi - Math.PI / 2; 
            let cosPhi = Math.cos(phi);
            let sinPhi = Math.sin(phi);
            
            for (let i = 0; i <= this.slices; i++) {
                let theta = i * deltaTheta; 
                let x = Math.cos(theta) * cosPhi;
                let y = sinPhi;
                let z = Math.sin(theta) * cosPhi;

                this.vertices.push(this.radius * x, this.radius * y, this.radius * z);
                this.normals.push(this.inside * x, this.inside * y, this.inside * z);
                this.texCoords.push(1-i / this.slices, 1-   j / this.stacks);
            }
        }
    }

    generateIndices() {
        for (let j = 0; j < this.stacks; j++) {
            for (let i = 0; i < this.slices; i++) {
                let indexA = j * (this.slices + 1) + i;
                let indexB = indexA + 1;
                let indexC = indexA + (this.slices + 1);
                let indexD = indexC + 1;

                if (this.inside === 1) {
                    // Outside view
                    this.indices.push(indexA, indexC, indexB);
                    this.indices.push(indexB, indexC, indexD);
                } else {
                    // Inside view
                    this.indices.push(indexA, indexB, indexC);
                    this.indices.push(indexB, indexD, indexC);
                }
            }
        }
    }
}

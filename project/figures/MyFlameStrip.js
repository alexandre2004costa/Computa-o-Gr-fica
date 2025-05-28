import { CGFobject } from '../../lib/CGF.js';

export class MyFlameStrip extends CGFobject {
    constructor(scene, width = 2.0, height = 2, segments = 20) {  
        super(scene);
        this.width = width;
        this.height = height;
        this.segments = segments; 
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        let halfBaseWidth = this.width / 2;

        for (let i = 0; i <= this.segments; i++) {
            let y = (i / this.segments) * this.height;
            let v = i / this.segments;

            let taperFactor = Math.pow(1.0 - v, 2.5); 
            let currentHalfWidth = halfBaseWidth * (0.05 + 0.95 * taperFactor);  

            this.vertices.push(-currentHalfWidth, y, 0); 
            this.vertices.push(currentHalfWidth, y, 0);  

            this.normals.push(0, 0, 1);
            this.normals.push(0, 0, 1);

            this.texCoords.push(0, v);
            this.texCoords.push(1, v);
        }

        for (let i = 0; i < this.segments; i++) {
            let idx = i * 2;

            this.indices.push(idx, idx + 1, idx + 2);
            this.indices.push(idx + 1, idx + 3, idx + 2);
        }

        this.vertices = new Float32Array(this.vertices);
        this.normals = new Float32Array(this.normals);
        this.texCoords = new Float32Array(this.texCoords);
        this.indices = new Uint16Array(this.indices);

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }

}

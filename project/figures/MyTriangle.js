import { CGFobject } from '../../lib/CGF.js';

export class MyTriangle extends CGFobject {
    constructor(scene, base = 1, height = 1) {
        super(scene);
        this.base = base;
        this.height = height;
        this.initBuffers();
    }

    initBuffers() {
        this.vertices = new Float32Array([
            -this.base / 2, 0, 0,   
            this.base / 2, 0, 0,    
            0, this.height, 0       
        ]);

        this.indices = new Uint16Array([
            0, 1, 2,    
            2, 1, 0    
        ]);

        this.normals = new Float32Array([
            0, 0, 1,    
            0, 0, 1,
            0, 0, 1
        ]);

        this.texCoords = new Float32Array([
            0, 0,       
            1, 0,      
            0.5, 1      
        ]);

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
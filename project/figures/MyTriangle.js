import { CGFobject } from '../../lib/CGF.js';

/**
 * MyTriangle
 * @param gl {WebGLRenderingContext}
 * @constructor
 */
export class MyTriangle extends CGFobject {
    constructor(scene, base = 1, height = 1) {
        super(scene);
        this.base = base;
        this.height = height;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [
            -this.base / 2, 0, 0, // Bottom-left
            this.base / 2, 0, 0,  // Bottom-right
            0, this.height, 0    
        ];

        this.indices = [
            0, 1, 2,
            2, 1, 0
        ];
            
        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}

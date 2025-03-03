import { CGFobject } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';

/**
 * MyTriangleSmall
 * @param gl {WebGLRenderingContext}
 * @constructor
 */
export class MyTriangleSmall extends MyTriangle {
    constructor(scene) {
        super(scene);
    }

    initBuffers() {
        super.initBuffers();
        
        this.vertices = [
            -1, 0, 0,	
            1, 0, 0,	
            0, 1, 0, 
            -1, 0, 0,	
            1, 0, 0,	
            0, 1, 0,      
        ];

        this.indices = [
            0, 1, 2,
            2, 1, 0,
            5, 4, 3
        ];

        this.normals = [
			0, 0, 1,
			0, 0, 1,
			0, 0, 1,
            0, 0, -1,
			0, 0, -1,
			0, 0, -1
		]
        this.initGLBuffers();
    }
}

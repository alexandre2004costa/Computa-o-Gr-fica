import { CGFobject } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';

/**
 * MyTriangleSmall
 * @param gl {WebGLRenderingContext}
 * @constructor
 */
export class MyTriangleSmall extends MyTriangle {
    constructor(scene, texCoords) {
        super(scene);
        this.texCoords = texCoords;
        this.initBuffers();
    }

    initBuffers() {
        super.initBuffers();
        
        this.vertices = [
            -1, 0, 0,	
            1, 0, 0,	
            0, 1, 0,    
        ];

        this.indices = [
            0, 1, 2,
            2, 1, 0
        ];
        this.initGLBuffers();
    }
}

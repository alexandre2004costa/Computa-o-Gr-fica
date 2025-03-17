import { CGFobject } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';

/**
 * MyTriangleBig
 * @param gl {WebGLRenderingContext}
 * @constructor
 */
export class MyTriangleBig extends MyTriangle {
    constructor(scene, texCoords) {
        super(scene);
        this.texCoords = texCoords;
        this.initBuffers();
    }

    initBuffers() {
        super.initBuffers();
        
        this.vertices = [
            -2, 0, 0,	
            2, 0, 0,	
            0, 2, 0,    
        ];

        this.indices = [
            0, 1, 2,
            2, 1, 0
        ];
        
        this.initGLBuffers();
    }
}
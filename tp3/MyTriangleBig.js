import { CGFobject } from '../lib/CGF.js';
import { MyTriangle } from './MyTriangle.js';

/**
 * MyTriangleBig
 * @param gl {WebGLRenderingContext}
 * @constructor
 */
export class MyTriangleBig extends MyTriangle {
    constructor(scene) {
        super(scene);
    }

    initBuffers() {
        super.initBuffers();
        
        this.vertices = [
            -2, 0, 0,	
            2, 0, 0,	
            0, 2, 0, 
            -2, 0, 0,	
            2, 0, 0,	
            0, 2, 0   
        ];

        this.indices = [
            0, 1, 2,
            2, 1, 0
        ];
        
        this.indices = [
            0, 1, 2,
            2, 1, 0,
            3, 4, 5,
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
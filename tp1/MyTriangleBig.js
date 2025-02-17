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
        
        const angle = -135 * Math.PI / 180;
        const scaleFactor = 2;
        
        let vertices = [];
        
        for (let i = 0; i < this.vertices.length; i += 3) {
            const x = this.vertices[i];
            const y = this.vertices[i + 1];
            
            const xRot = x * Math.cos(angle) - y * Math.sin(angle);
            const yRot = x * Math.sin(angle) + y * Math.cos(angle);
            
            vertices.push(xRot * scaleFactor);
            vertices.push(yRot * scaleFactor);
            vertices.push(this.vertices[i + 2]); 
        }
        
        this.vertices = vertices;
        this.initGLBuffers();
    }
}
import { CGFobject } from '../../lib/CGF.js';

export class MyCylinder extends CGFobject {
    constructor(scene, slices, radiusTop, radiusBottom, height, capped = false) {
        super(scene);
        this.slices = slices;
        this.radiusTop = radiusTop;
        this.radiusBottom = radiusBottom;
        this.height = height;
        this.capped = capped;

        this.initBuffers();
    }

    initBuffers() {
        this.vertices = [];
        this.indices = [];
        this.normals = [];
        this.texCoords = [];

        var ang = 0;
        var alphaAng = 2*Math.PI/this.slices;

        // Lateral surface
        for(var i = 0; i <= this.slices; i++) {
            var sa = Math.sin(ang);
            var ca = Math.cos(ang);

            // Push vertices
            this.vertices.push(ca*this.radiusBottom, 0, -sa*this.radiusBottom);  // Bottom
            this.vertices.push(ca*this.radiusTop, this.height, -sa*this.radiusTop);  // Top

            // Push normals
            var normalX = ca;
            var normalZ = -sa;
            this.normals.push(normalX, 0, normalZ);
            this.normals.push(normalX, 0, normalZ);

            // Push texture coordinates
            this.texCoords.push(i/this.slices, 1);
            this.texCoords.push(i/this.slices, 0);

            if (i < this.slices) {
                this.indices.push(2*i, 2*i+1, 2*i+2);
                this.indices.push(2*i+1, 2*i+3, 2*i+2);
            }

            ang += alphaAng;
        }

        // Caps (if requested)
        if (this.capped) {
            // Bottom cap
            var startIndex = this.vertices.length/3;
            this.vertices.push(0, 0, 0); // Center
            this.normals.push(0, -1, 0);
            this.texCoords.push(0.5, 0.5);

            ang = 0;
            for(var i = 0; i <= this.slices; i++) {
                var sa = Math.sin(ang);
                var ca = Math.cos(ang);
                
                this.vertices.push(ca*this.radiusBottom, 0, -sa*this.radiusBottom);
                this.normals.push(0, -1, 0);
                this.texCoords.push(0.5 + 0.5*ca, 0.5 - 0.5*sa);

                if (i < this.slices) {
                    this.indices.push(startIndex, startIndex+i+1, startIndex+i+2);
                }
                
                ang += alphaAng;
            }

            // Top cap
            startIndex = this.vertices.length/3;
            this.vertices.push(0, this.height, 0); // Center
            this.normals.push(0, 1, 0);
            this.texCoords.push(0.5, 0.5);

            ang = 0;
            for(var i = 0; i <= this.slices; i++) {
                var sa = Math.sin(ang);
                var ca = Math.cos(ang);
                
                this.vertices.push(ca*this.radiusTop, this.height, -sa*this.radiusTop);
                this.normals.push(0, 1, 0);
                this.texCoords.push(0.5 + 0.5*ca, 0.5 - 0.5*sa);

                if (i < this.slices) {
                    this.indices.push(startIndex, startIndex+i+2, startIndex+i+1);
                }
                
                ang += alphaAng;
            }
        }

        this.primitiveType = this.scene.gl.TRIANGLES;
        this.initGLBuffers();
    }
}
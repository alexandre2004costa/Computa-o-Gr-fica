import { CGFobject } from '../../lib/CGF.js';

/**
 * MyCylinder - Creates a cylinder with optional caps and configurable radii
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 * @param {Number} slices - Number of divisions around the cylinder
 * @param {Number} radiusTop - Radius of the top face
 * @param {Number} radiusBottom - Radius of the bottom face
 * @param {Number} height - Height of the cylinder
 * @param {Boolean} capped - Whether to include top and bottom caps
 */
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

        // Generate lateral surface
        for(var i = 0; i <= this.slices; i++) {
            var sa = Math.sin(ang);
            var ca = Math.cos(ang);

            // Add bottom and top vertices for current angle
            this.vertices.push(ca*this.radiusBottom, 0, -sa*this.radiusBottom);  // Bottom
            this.vertices.push(ca*this.radiusTop, this.height, -sa*this.radiusTop);  // Top

            // Calculate normal vector (same for bottom and top at this angle)
            var normalX = ca;
            var normalZ = -sa;
            this.normals.push(normalX, 0, normalZ);
            this.normals.push(normalX, 0, normalZ);

            // Calculate texture coordinates
            this.texCoords.push(i/this.slices, 1);  // Bottom
            this.texCoords.push(i/this.slices, 0);  // Top

            // Create triangles for the curved surface
            if (i < this.slices) {
                this.indices.push(2*i, 2*i+1, 2*i+2);
                this.indices.push(2*i+1, 2*i+3, 2*i+2);
            }

            ang += alphaAng;
        }

        // Add caps 
        if (this.capped) {
            // Bottom cap
            var startIndex = this.vertices.length/3;
            this.vertices.push(0, 0, 0); // Center
            this.normals.push(0, -1, 0); // Normal points down
            this.texCoords.push(0.5, 0.5);

            ang = 0;
            for(var i = 0; i <= this.slices; i++) {
                var sa = Math.sin(ang);
                var ca = Math.cos(ang);
                
                // Add outer edges vertices for bottom cap
                this.vertices.push(ca*this.radiusBottom, 0, -sa*this.radiusBottom);
                this.normals.push(0, -1, 0);
                this.texCoords.push(0.5 + 0.5*ca, 0.5 - 0.5*sa);

                // Create triangles for bottom cap
                if (i < this.slices) {
                    this.indices.push(startIndex, startIndex+i+1, startIndex+i+2);
                }
                
                ang += alphaAng;
            }

            // Top cap
            startIndex = this.vertices.length/3;
            this.vertices.push(0, this.height, 0); // Center
            this.normals.push(0, 1, 0); // Normal points up
            this.texCoords.push(0.5, 0.5);

            ang = 0;
            for(var i = 0; i <= this.slices; i++) {
                var sa = Math.sin(ang);
                var ca = Math.cos(ang);
                
                // Add rim vertices for top cap
                this.vertices.push(ca*this.radiusTop, this.height, -sa*this.radiusTop);
                this.normals.push(0, 1, 0);
                this.texCoords.push(0.5 + 0.5*ca, 0.5 - 0.5*sa);

                // Create triangles for top cap (note opposite winding)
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
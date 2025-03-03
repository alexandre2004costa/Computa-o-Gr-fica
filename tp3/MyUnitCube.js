import {CGFobject} from '../lib/CGF.js';
/**
 * MyUnitCube
 * @constructor
 * @param scene - Reference to MyScene object
 */
export class MyUnitCube extends CGFobject {
    constructor(scene) {
        super(scene);
        this.initBuffers();
    }

    initBuffers() {
		this.vertices = [
            -0.5, 0.5, 0.5,	    //0 Top face - bottom left corner
			-0.5, 0.5, -0.5,	//1 Top face - top left corner
			0.5, 0.5, 0.5,	    //2 Top face - bottom right corner
            0.5, 0.5, -0.5,	    //3 Top face - top right corner

            -0.5, -0.5, 0.5,	//4 Bottom face - bottom left corner
			-0.5, -0.5, -0.5,	//5 Bottom face - top left corner
            0.5, -0.5, 0.5,	    //6 Bottom face - bottom right corner
            0.5, -0.5, -0.5,	//7 Bottom face - top right corner

            -0.5, 0.5, 0.5,	    //0 Top face - bottom left corner
			-0.5, 0.5, -0.5,	//1 Top face - top left corner
			0.5, 0.5, 0.5,	    //2 Top face - bottom right corner
            0.5, 0.5, -0.5,	    //3 Top face - top right corner

            -0.5, -0.5, 0.5,	//4 Bottom face - bottom left corner
			-0.5, -0.5, -0.5,	//5 Bottom face - top left corner
            0.5, -0.5, 0.5,	    //6 Bottom face - bottom right corner
            0.5, -0.5, -0.5,	//7 Bottom face - top right corner

            -0.5, 0.5, 0.5,	    //0 Top face - bottom left corner
			-0.5, 0.5, -0.5,	//1 Top face - top left corner
			0.5, 0.5, 0.5,	    //2 Top face - bottom right corner
            0.5, 0.5, -0.5,	    //3 Top face - top right corner
            
            -0.5, -0.5, 0.5,	//4 Bottom face - bottom left corner
			-0.5, -0.5, -0.5,	//5 Bottom face - top left corner
            0.5, -0.5, 0.5,	    //6 Bottom face - bottom right corner
            0.5, -0.5, -0.5	    //7 Bottom face - top right corner
		];

		this.indices = [

			0, 1, 2,
            2, 1, 0,
			1, 3, 2,
            2, 3, 1,

			2, 3, 6,
			3, 7, 6,
            6, 3, 2,
            6, 7, 3,

			6, 7, 4,
			7, 5, 4,
            4, 7, 6,
            4, 5, 7,

			4, 5, 0,
			5, 1, 0,
            0, 5, 4,
            0, 1, 5,

			4, 0, 6,
			0, 2, 6,
            6, 0, 4,
            6, 2, 0,

			1, 5, 3,
			5, 7, 3,
            3, 5, 1,
            3, 7, 5

		];

        this.normals = [
            // Top face (0,1,0)
            0, 1, 0,  0, 1, 0,  0, 1, 0,  0, 1, 0,
            
            // Bottom face (0,-1,0)
            0, -1, 0,  0, -1, 0,  0, -1, 0,  0, -1, 0,
        
            // Front face (0,0,1)
            0, 0, 1,  0, 0, -1,  0, 0, 1,  0, 0, -1,
        
            // Back face (0,0,-1)
            0, 0, 1,  0, 0, -1,  0, 0, 1,  0, 0, -1,
        
            // Left face (-1,0,0)
            -1, 0, 0,  -1, 0, 0,  1, 0, 0,  1, 0, 0,
        
            // Right face (1,0,0)
            -1, 0, 0,  -1, 0, 0,  1, 0, 0,  1, 0, 0
        ];

        //The defined indices (and corresponding vertices)
        //will be read in groups of three to draw triangles
        this.primitiveType = this.scene.gl.TRIANGLES;

        this.initGLBuffers();
    }
}


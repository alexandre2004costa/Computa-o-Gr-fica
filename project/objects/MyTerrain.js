import { CGFobject, CGFshader, CGFtexture } from "../../lib/CGF.js";
import { MyPlane } from "../figures/MyPlane.js";

/**
 * MyTerrain - Creates a terrain with mixed grass and water areas
 * @constructor
 * @param {CGFscene} scene - Reference to the scene
 */
export class MyTerrain extends CGFobject {
    constructor(scene) {
        super(scene);
        // Create a highly subdivided plane for the terrain
        this.plane = new MyPlane(scene, 50);

        // Load textures for terrain components
        this.grassTex = new CGFtexture(scene, "textures/gra.jpg");
        this.waterTex = new CGFtexture(scene, "textures/water.jpg");
        this.maskTex = new CGFtexture(scene, "images/waterMask.png");
        this.waterMapTex = new CGFtexture(scene, "images/waterMap.jpg");

        // Initialize custom shader for terrain rendering
        this.shader = new CGFshader(scene.gl, "shaders/terrain.vert", "shaders/terrain.frag");

        // Set shader uniform locations for textures
        this.shader.setUniformsValues({
            grassSampler: 0,
            waterSampler: 1,
            maskSampler: 2,
            waterMapSampler: 3,
            timeFactor: 0.0
        });
    }

    /**
     * Updates terrain animation
     * @param {Number} t - Current time
     */
    update(t) {
        this.shader.setUniformsValues({
            timeFactor: t / 100.0
        });
    }

    /**
     * Renders the terrain with shader effects
     */
    display() {
        // Activate custom shader
        this.scene.setActiveShader(this.shader);

        // Bind all textures to their respective texture units
        this.grassTex.bind(0);
        this.waterTex.bind(1);
        this.maskTex.bind(2);
        this.waterMapTex.bind(3);

        // Render the terrain plane
        this.scene.pushMatrix();
        this.scene.scale(400, 1, 400);  // Scale to cover a large area
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);  // Rotate to horizontal
        this.plane.display();
        this.scene.popMatrix();

        // Restore default shader
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}
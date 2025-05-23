import { CGFobject, CGFshader, CGFtexture } from "../../lib/CGF.js";
import { MyPlane } from "../figures/MyPlane.js";

export class MyTerrain extends CGFobject {
    constructor(scene) {
        super(scene);
        
        // Plano simples
        this.plane = new MyPlane(scene, 50);
        
        // Texturas
        this.grassTex = new CGFtexture(scene, "textures/gra.jpg");
        this.waterTex = new CGFtexture(scene, "textures/water.jpg");
        this.maskTex = new CGFtexture(scene, "images/waterMask.png");
        
        // Shader
        this.shader = new CGFshader(scene.gl, "shaders/terrain.vert", "shaders/terrain.frag");
        this.shader.setUniformsValues({
            grassSampler: 0,
            waterSampler: 1,
            maskSampler: 2,
            time: 0.0
        });
    }
    
    update(t) {
        this.shader.setUniformsValues({ time: t / 1000.0 });
    }
    
    display() {
        this.scene.setActiveShader(this.shader);
        
        this.grassTex.bind(0);
        this.waterTex.bind(1);
        this.maskTex.bind(2);
        
        this.scene.pushMatrix();
        this.scene.scale(400, 1, 400);
        this.scene.rotate(-Math.PI / 2, 1, 0, 0);
        this.plane.display();
        this.scene.popMatrix();
        
        this.scene.setActiveShader(this.scene.defaultShader);
    }
}
import {CGFinterface, dat} from '../lib/CGF.js';

/**
* MyInterface
* @constructor
*/
export class MyInterface extends CGFinterface {
    constructor() {
        super();
    }

    init(application) {
        // call CGFinterface init
        super.init(application);
        
        // init GUI. For more information on the methods, check:
        // https://github.com/dataarts/dat.gui/blob/master/API.md
        this.gui = new dat.GUI();

        //Checkbox element in GUI
        this.gui.add(this.scene, 'displayAxis').name('Display Axis');

        //Slider element in GUI
        this.gui.add(this.scene, 'scaleFactor', 0.1, 5).name('Scale Factor');

        this.gui.add(this.scene, 'showTriangle').name('Triangle');
        this.gui.add(this.scene, 'showDiamond').name('Diamond');
        this.gui.add(this.scene, 'showParallelogram').name('Parallelogram');
        this.gui.add(this.scene, 'showTriangleSmall').name('Triangle Small');
        this.gui.add(this.scene, 'showTriangleBig').name('Triangle Big');

        this.gui.add(this.scene, 'showTanTriangle1').name('Triangle1');
        this.gui.add(this.scene, 'showTanTriangle2').name('Triangle2');
        this.gui.add(this.scene, 'showTanTriangle3').name('Triangle3');
        this.gui.add(this.scene, 'showTanTriangle4').name('Triangle4');
        this.gui.add(this.scene, 'showTanTriangle5').name('Triangle5');
        this.gui.add(this.scene, 'showTanParallelogram').name('Para');
        this.gui.add(this.scene, 'showTanDiamond').name('Dia')

        return true;
    }
}
package General {
    doc /* General View cases for the fork renderer (SysML v2 8.2.3.5-8.2.3.8). */
    private import ScalarValues::Real;

    package Vehicles {
        enum def Gear {
            enum park;
            enum drive;
            enum reverse;
        }
        attribute def Mass :> Real;

        part def Vehicle {
            attribute mass : Mass;
            attribute gear : Gear;
            part wheels : Wheel[4];
            part engine : Engine;
            ref part driver : Driver;
        }
        part def Car :> Vehicle {
            attribute redefines mass;
            part frontWheels :> wheels[2];
        }
        part def Wheel {
            attribute diameter : Real;
            part hub : Hub;
        }
        part def Hub;
        part def Engine {
            attribute power : Real;
        }
        part def Driver;
    }

    package Fleet {
        private import Vehicles::*;
        part myCar : Car {
            ref part owner : Driver;
            ref part chauffeur ::> owner;
        }
    }

    view structure : StandardViewDefinitions::GeneralView {
        expose Vehicles::*;
    }
    view fleet : StandardViewDefinitions::GeneralView {
        expose General::**;
    }
}

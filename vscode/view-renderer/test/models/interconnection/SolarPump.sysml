package SolarPump {
    doc /* A solar water pumping station, the interconnection view's test model: typed and
         * conjugated ports, flows on connections and interfaces (both directions), an item flow
         * without a connection, binding connectors to nested ports and an unconnected part. */
    private import StandardViewDefinitions::*;

    item def Water;
    item def DcPower;
    item def Command;
    item def Telemetry;
    item def Level;

    port def WaterPort { out item water : Water; }
    port def DcPort { out item power : DcPower; }
    port def ControlPort {
        in item command : Command;
        out item telemetry : Telemetry;
    }
    port def LevelPort { out item level : Level; }

    connection def Pipe {
        end source : WaterPort;
        end sink : ~WaterPort;
    }
    interface def ControlLink {
        end controllerSide : ~ControlPort;
        end pumpSide : ControlPort;
    }

    part def Well { port outlet : WaterPort; }
    part def Tank {
        port inlet : ~WaterPort;
        port levelOut : LevelPort;
    }
    part def SolarArray { port dcOut : DcPort; }
    part def Controller {
        port dcIn : ~DcPort;
        port dcOut : DcPort;
        port pumpLink : ~ControlPort;
        port levelIn : ~LevelPort;
    }
    part def Motor { port dcIn : ~DcPort; }
    part def Impeller {
        port suction : ~WaterPort;
        port discharge : WaterPort;
    }
    part def PumpUnit {
        port dcIn : ~DcPort;
        port suction : ~WaterPort;
        port discharge : WaterPort;
        port control : ControlPort;
        part motor : Motor;
        part impeller : Impeller;
        bind dcIn = motor.dcIn;
        bind suction = impeller.suction;
        bind discharge = impeller.discharge;
    }
    part def Operator;

    part def PumpingStation {
        part well : Well;
        part array : SolarArray;
        part controller : Controller;
        part pump : PumpUnit;
        part tank : Tank;
        part operator : Operator;

        connection supplyPipe : Pipe connect well.outlet to pump.suction;
        connect pump.discharge to tank.inlet;
        connect array.dcOut to controller.dcIn;
        // Written against the flow: the flow, not the connection, says which way power goes.
        connect pump.dcIn to controller.dcOut;
        interface control : ControlLink connect controller.pumpLink to pump.control;

        flow of Water from well.outlet.water to pump.suction.water;
        flow of Water from pump.discharge.water to tank.inlet.water;
        flow of DcPower from array.dcOut.power to controller.dcIn.power;
        flow of DcPower from controller.dcOut.power to pump.dcIn.power;
        flow of Command from controller.pumpLink.command to pump.control.command;
        flow of Telemetry from pump.control.telemetry to controller.pumpLink.telemetry;
        // An item flow with no connection under it.
        flow levelReading of Level from tank.levelOut.level to controller.levelIn.level;
    }

    view stationView : InterconnectionView {
        expose PumpingStation;
    }
}

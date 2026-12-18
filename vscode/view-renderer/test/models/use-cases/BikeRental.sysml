package BikeRental {
    private import StandardViewDefinitions::*;

    part def Dock;
    part def Rider;
    part def PaymentProvider;
    part def Technician;

    use case def RentBike {
        subject dock : Dock;
        actor rider : Rider;
        objective {
            doc /* The rider rides away on an unlocked bike, and the rental is
                 * charged to the rider's account when the bike is returned to
                 * any dock of the network. */
        }
    }
    use case def PayRental {
        subject dock : Dock;
        actor rider : Rider;
        actor provider : PaymentProvider;
        objective { doc /* The rental is paid. */ }
    }
    use case def ReleaseBike {
        subject dock : Dock;
        actor rider : Rider;
    }
    use case def ServiceDock {
        subject dock : Dock;
        actor technician : Technician;
        objective { doc /* The dock is back in service. */ }
    }

    use case release : ReleaseBike;

    // An included use case declared in place, and an include of an existing use case.
    use case rent : RentBike {
        subject dock;
        include use case pay : PayRental {
            subject dock;
            actor :>> rider = rent::rider;
        }
        include release;
    }

    view rental : GeneralView {
        expose BikeRental::RentBike;
        expose BikeRental::PayRental;
        expose BikeRental::rent;
        expose BikeRental::release;
    }
    view service : GeneralView {
        expose BikeRental::ServiceDock;
    }
}

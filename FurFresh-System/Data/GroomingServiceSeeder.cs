namespace FurFresh_System.Data
{
    public static class GroomingServiceSeeder
    {
        public static void SeedIfEmpty(AppDbContext db)
        {
            // Even an inactive or partially configured catalog belongs to the admin.
            if (db.GroomingServices.Any())
                return;

            // DOG GROOMING PACKAGES

            AddService(
                db, "Essential Care", "Dog", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 425m },
                    { "Medium", 550m },
                    { "Large", 720m },
                    { "XL", 935m },
                    { "XXL", 1105m }
                });

            AddService(
                db, "Complete Care", "Dog", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 550m },
                    { "Medium", 680m },
                    { "Large", 890m },
                    { "XL", 1150m },
                    { "XXL", 1360m }
                });

            AddService(
                db, "Deluxe Care", "Dog", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 720m },
                    { "Medium", 890m },
                    { "Large", 1150m },
                    { "XL", 1400m },
                    { "XXL", 1615m }
                });


            // CAT GROOMING PACKAGES

            AddService(
                db, "Essential Care", "Cat", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 425m },
                    { "Medium", 550m },
                    { "Large", 640m }
                });

            AddService(
                db, "Complete Care", "Cat", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 550m },
                    { "Medium", 680m },
                    { "Large", 810m }
                });

            AddService(
                db, "Deluxe Care", "Cat", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 720m },
                    { "Medium", 890m },
                    { "Large", 1020m }
                });


            // GROOMING ADD-ONS

            AddService(
                db, "Dematting", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 200m },
                    { "Medium", 300m },
                    { "Large", 400m }
                });

            AddService(
                db, "Deshedding", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 200m },
                    { "Large", 300m }
                });

            AddService(
                db, "Tear Stain Wipe", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 100m },
                    { "Medium", 100m },
                    { "Large", 100m }
                });

            AddService(
                db, "Whitening Shampoo", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 150m },
                    { "Large", 150m }
                });

            AddService(
                db, "Teeth Brushing", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 150m },
                    { "Large", 150m }
                });

            AddService(
                db, "Anal Sac", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 200m },
                    { "Medium", 200m },
                    { "Large", 200m }
                });

            AddService(
                db, "Nail Filing", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 150m },
                    { "Large", 150m }
                });

            AddService(
                db, "Medicated Bath", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 250m },
                    { "Medium", 250m },
                    { "Large", 250m }
                });

            // Save the entire catalog and its prices in one transaction.
            db.SaveChanges();
        }

        private static void AddService(
            AppDbContext db,
            string serviceName,
            string petType,
            string serviceType,
            Dictionary<string, decimal> prices)
        {
            db.GroomingServices.Add(new GroomingService
            {
                ServiceName = serviceName,
                PetType = petType,
                ServiceType = serviceType,
                ServiceFee = prices["Small"],
                IsActive = true,
                Prices = prices.Select(price => new GroomingServicePrice
                {
                    PetSize = price.Key,
                    Price = price.Value
                }).ToList()
            });
        }
    }
}

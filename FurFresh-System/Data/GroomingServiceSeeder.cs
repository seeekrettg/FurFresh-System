using Microsoft.EntityFrameworkCore;

namespace FurFresh_System.Data
{
    public static class GroomingServiceSeeder
    {
        public static async Task SeedAsync(AppDbContext db)
        {
            // CLASSIFY EXISTING UNCLASSIFIED PACKAGES

            var existingPackages = await db.GroomingServices
                .Where(s => s.ServiceType == null ||
                            s.ServiceType == "")
                .ToListAsync();

            foreach (var package in existingPackages)
            {
                package.ServiceType = "Package";
            }

            await db.SaveChangesAsync();


            // DOG GROOMING PACKAGES

            await AddServiceAsync(
                db, "Essential Care", "Dog", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 425m },
                    { "Medium", 550m },
                    { "Large", 720m },
                    { "XL", 935m },
                    { "XXL", 1105m }
                });

            await AddServiceAsync(
                db, "Complete Care", "Dog", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 550m },
                    { "Medium", 680m },
                    { "Large", 890m },
                    { "XL", 1150m },
                    { "XXL", 1360m }
                });

            await AddServiceAsync(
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

            await AddServiceAsync(
                db, "Essential Care", "Cat", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 425m },
                    { "Medium", 550m },
                    { "Large", 640m }
                });

            await AddServiceAsync(
                db, "Complete Care", "Cat", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 550m },
                    { "Medium", 680m },
                    { "Large", 810m }
                });

            await AddServiceAsync(
                db, "Deluxe Care", "Cat", "Package",
                new Dictionary<string, decimal>
                {
                    { "Small", 720m },
                    { "Medium", 890m },
                    { "Large", 1020m }
                });


            // GROOMING ADD-ONS

            await AddServiceAsync(
                db, "Dematting", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 200m },
                    { "Medium", 300m },
                    { "Large", 400m }
                });

            await AddServiceAsync(
                db, "Deshedding", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 200m },
                    { "Large", 300m }
                });

            await AddServiceAsync(
                db, "Tear Stain Wipe", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 100m },
                    { "Medium", 100m },
                    { "Large", 100m }
                });

            await AddServiceAsync(
                db, "Whitening Shampoo", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 150m },
                    { "Large", 150m }
                });

            await AddServiceAsync(
                db, "Teeth Brushing", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 150m },
                    { "Large", 150m }
                });

            await AddServiceAsync(
                db, "Anal Sac", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 200m },
                    { "Medium", 200m },
                    { "Large", 200m }
                });

            await AddServiceAsync(
                db, "Nail Filing", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 150m },
                    { "Medium", 150m },
                    { "Large", 150m }
                });

            await AddServiceAsync(
                db, "Medicated Bath", "Both", "AddOn",
                new Dictionary<string, decimal>
                {
                    { "Small", 250m },
                    { "Medium", 250m },
                    { "Large", 250m }
                });
        }


        // METHOD FOR ADDING PACKAGES AND ADD-ONS

        private static async Task AddServiceAsync(
            AppDbContext db,
            string serviceName,
            string petType,
            string serviceType,
            Dictionary<string, decimal> prices)
        {
            var service = await db.GroomingServices
                .FirstOrDefaultAsync(s =>
                    s.ServiceName == serviceName &&
                    s.PetType == petType &&
                    s.ServiceType == serviceType);

            if (service == null)
            {
                service = new GroomingService
                {
                    ServiceName = serviceName,
                    PetType = petType,
                    ServiceType = serviceType,
                    ServiceFee = prices["Small"],
                    IsActive = true
                };

                db.GroomingServices.Add(service);

                await db.SaveChangesAsync();
            }

            foreach (var price in prices)
            {
                bool exists =
                    await db.GroomingServicePrices.AnyAsync(p =>
                        p.ServiceId == service.ServiceId &&
                        p.PetSize == price.Key);

                if (!exists)
                {
                    db.GroomingServicePrices.Add(
                        new GroomingServicePrice
                        {
                            ServiceId = service.ServiceId,
                            PetSize = price.Key,
                            Price = price.Value
                        });
                }
            }

            await db.SaveChangesAsync();
        }
    }
}   
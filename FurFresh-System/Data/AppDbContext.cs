
using Microsoft.EntityFrameworkCore;
using FurFresh_System.Models;

namespace FurFresh_System.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }

        public DbSet<Pet> Pets { get; set; }
        public DbSet<Groomer> Groomers { get; set; }

        public DbSet<GroomingService> GroomingServices { get; set; }

        public DbSet<GroomingServicePrice> GroomingServicePrices { get; set; }

        public DbSet<Appointment> Appointments { get; set; }

        public DbSet<GroomingHistory> GroomingHistories { get; set; }

        public DbSet<AppointmentAddOn> AppointmentAddOns { get; set; }
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Groomer>()
                .HasIndex(g => g.Name).IsUnique().HasFilter("[IsActive] = 1");

            // USER
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            modelBuilder.Entity<User>()
                .Property(u => u.IsActive)
                .HasDefaultValue(true);

            // GROOMING SERVICE PRICE
            modelBuilder.Entity<GroomingServicePrice>()
                .HasOne(p => p.GroomingService)
                .WithMany(s => s.Prices)
                .HasForeignKey(p => p.ServiceId)
                .OnDelete(DeleteBehavior.Restrict);

            // Prevent duplicate prices for the same service and size
            modelBuilder.Entity<GroomingServicePrice>()
                .HasIndex(p => new { p.ServiceId, p.PetSize })
                .IsUnique();

            // APPOINTMENT
            modelBuilder.Entity<Appointment>()
                .HasOne<User>()
                .WithMany()
                .HasForeignKey(a => a.UserId);

            modelBuilder.Entity<Appointment>()
                .HasOne<Pet>()
                .WithMany()
                .HasForeignKey(a => a.PetId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Appointment>()
                .HasOne<GroomingService>()
                .WithMany(s => s.Appointments)
                .HasForeignKey(a => a.ServiceId)
                .OnDelete(DeleteBehavior.Restrict);

            // GROOMING HISTORY
            modelBuilder.Entity<GroomingHistory>()
                .HasIndex(h => h.AppointmentId)
                .IsUnique();

            modelBuilder.Entity<GroomingHistory>()
                .HasOne<Appointment>()
                .WithMany()
                .HasForeignKey(h => h.AppointmentId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<GroomingHistory>()
                .HasOne(h => h.Pet)
                .WithMany()
                .HasForeignKey(h => h.PetId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<GroomingHistory>()
                .HasOne(h => h.Service)
                .WithMany()
                .HasForeignKey(h => h.ServiceId)
                .OnDelete(DeleteBehavior.Restrict);

            // NEW: APPOINTMENT ADD-ON RELATIONSHIPS

            modelBuilder.Entity<AppointmentAddOn>()
                .HasOne(a => a.Appointment)
                .WithMany()
                .HasForeignKey(a => a.AppointmentId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<AppointmentAddOn>()
                .HasOne(a => a.GroomingService)
                .WithMany()
                .HasForeignKey(a => a.ServiceId)
                .OnDelete(DeleteBehavior.Restrict);

            // Prevent selecting the same add-on twice
            modelBuilder.Entity<AppointmentAddOn>()
                .HasIndex(a => new
                {
                    a.AppointmentId,
                    a.ServiceId
                })
                .IsUnique();

        }
    }
}

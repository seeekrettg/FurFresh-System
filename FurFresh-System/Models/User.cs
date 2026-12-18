using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.Models
{
    public class User
    {
        [Key]

        public int UserId { get; set; }

        [Required] 
        public string FullName { get; set; } = "";

        [Required] 
        public string Email { get; set; } = "";

        [Required]  
        public string ContactNumber { get; set; } = "";

        [Required] 
        public string PasswordHash { get; set; } = "";

        [Required] 
        public string UserRole { get; set; } = Roles.PetOwner;

        public bool IsActive { get; set; } = true;
    }

    public static class Roles
    {
        public const string PetOwner = "PetOwner";
        public const string Admin = "Admin";
    }
}

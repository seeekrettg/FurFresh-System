using System.ComponentModel.DataAnnotations;

namespace FurFresh_System.ViewModels
{
    public class ServiceManagementViewModel
    {
        public int ServiceId { get; set; }

        [Required]
        [StringLength(100)]
        public string ServiceName { get; set; } = "";

        [Required]
        [RegularExpression("^(Package|AddOn)$")]
        public string ServiceType { get; set; } = "Package";

        [Required]
        [RegularExpression("^(Dog|Cat|Both)$")]
        public string PetType { get; set; } = "Dog";

        public decimal? SmallPrice { get; set; }

        public decimal? MediumPrice { get; set; }

        public decimal? LargePrice { get; set; }

        public decimal? XLPrice { get; set; }

        public decimal? XXLPrice { get; set; }
    }
}
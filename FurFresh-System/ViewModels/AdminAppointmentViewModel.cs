namespace FurFresh_System.ViewModels
{
    public class AdminAppointmentViewModel
    {
        public int AppointmentId { get; set; }

        public string CustomerName { get; set; } = "";
        public string ContactNumber { get; set; } = "";

        public string PetName { get; set; } = "";
        public string PetType { get; set; } = "";
        public string PetSize { get; set; } = "";

        public string ServiceName { get; set; } = "";

        public DateTime BookingDate { get; set; }
        public TimeSpan BookingTime { get; set; }

        public string BookingStatus { get; set; } = "";
        public string ReferenceNumber { get; set; } = "";

        public bool HasPaymentProof { get; set; }

        public decimal? PackagePrice { get; set; }
        public decimal AddOnTotal { get; set; }

        public string? SpecialNote { get; set; }
        public string? AdminRemarks { get; set; }

        public decimal? TotalPrice =>
            PackagePrice.HasValue
                ? PackagePrice.Value + AddOnTotal
                : null;

        public string BookingCode =>
            $"#FF-{BookingDate.Year}-{AppointmentId:D5}";
    }
}
import CardNav from '@/components/CardNav';

const CardNavDemo = () => {
  const items = [
    {
      label: "About",
      bgColor: "#0D0716",
      textColor: "#fff",
      links: [
        { label: "Company", href: "/about/company", ariaLabel: "About Company" },
        { label: "Careers", href: "/about/careers", ariaLabel: "About Careers" }
      ]
    },
    {
      label: "Projects", 
      bgColor: "#170D27",
      textColor: "#fff",
      links: [
        { label: "Featured", href: "/projects/featured", ariaLabel: "Featured Projects" },
        { label: "Case Studies", href: "/projects/cases", ariaLabel: "Project Case Studies" }
      ]
    },
    {
      label: "Contact",
      bgColor: "#271E37", 
      textColor: "#fff",
      links: [
        { label: "Email", href: "mailto:contact@company.com", ariaLabel: "Email us" },
        { label: "Twitter", href: "https://twitter.com", ariaLabel: "Twitter" },
        { label: "LinkedIn", href: "https://linkedin.com", ariaLabel: "LinkedIn" }
      ]
    }
  ];

  // Using a text logo as placeholder - you can replace with an actual logo image
  const logoDataUrl = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='40' viewBox='0 0 100 40'%3E%3Ctext x='10' y='28' font-family='Arial, sans-serif' font-size='20' font-weight='bold' fill='%23000'%3ELogo%3C/text%3E%3C/svg%3E";

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative">
      <CardNav
        logo={logoDataUrl}
        logoAlt="Company Logo"
        items={items}
        baseColor="#fff"
        menuColor="#000"
        buttonBgColor="#111"
        buttonTextColor="#fff"
        ease="power3.out"
      />
      
      {/* Demo content to show the navbar works with page content */}
      <div className="pt-32 px-6 max-w-4xl mx-auto">
        <div className="text-center text-white">
          <h1 className="text-5xl font-bold mb-4">Card Nav Demo</h1>
          <p className="text-xl text-gray-300 mb-8">
            Click the hamburger menu to see the animated card navigation
          </p>
          <div className="mt-20 p-8 bg-white/10 backdrop-blur-sm rounded-xl">
            <h2 className="text-2xl font-semibold mb-4">Features:</h2>
            <ul className="text-left space-y-3 text-gray-200">
              <li>✨ Smooth GSAP animations</li>
              <li>📱 Fully responsive design</li>
              <li>🎨 Customizable colors and styling</li>
              <li>♿ Accessible with ARIA labels</li>
              <li>🔄 Animated card transitions</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CardNavDemo;

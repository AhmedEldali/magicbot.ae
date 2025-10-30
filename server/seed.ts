import { storage } from "./storage";
import { InsertMessage } from "@shared/schema";

const defaultMessages: InsertMessage[] = [
  // Greetings
  {
    sender: "elyassi",
    enText: "Hello! I'm Elyassi, your digital transformation magician. How can I help you today?",
    arText: "مرحباً! أنا إلياسي، ساحر التحول الرقمي الخاص بك. كيف يمكنني مساعدتك اليوم؟",
    category: "greeting",
  },
  {
    sender: "elyassi",
    enText: "Welcome to Magicbot! I'm here to help you transform your business with cutting-edge technology.",
    arText: "مرحباً بك في ماجيك بوت! أنا هنا لمساعدتك في تحويل عملك بأحدث التقنيات.",
    category: "greeting",
  },
  
  // Services
  {
    sender: "elyassi",
    enText: "We offer AI-powered solutions that can automate your business processes and increase efficiency by up to 50%.",
    arText: "نقدم حلول مدعومة بالذكاء الاصطناعي يمكنها أتمتة عمليات عملك وزيادة الكفاءة بنسبة تصل إلى 50٪.",
    category: "services",
  },
  {
    sender: "elyassi",
    enText: "Our cloud infrastructure services ensure your systems are scalable, secure, and always available.",
    arText: "تضمن خدمات البنية التحتية السحابية لدينا أن تكون أنظمتك قابلة للتوسع وآمنة ومتاحة دائماً.",
    category: "services",
  },
  {
    sender: "elyassi",
    enText: "We provide custom software development tailored to your unique business needs and challenges.",
    arText: "نوفر تطوير برمجيات مخصص يتناسب مع احتياجات وتحديات عملك الفريدة.",
    category: "services",
  },
  
  // FAQ
  {
    sender: "elyassi",
    enText: "Our typical project timeline ranges from 2-6 months, depending on complexity and scope.",
    arText: "يتراوح الإطار الزمني النموذجي لمشروعنا من 2-6 أشهر، اعتماداً على التعقيد والنطاق.",
    category: "faq",
  },
  {
    sender: "elyassi",
    enText: "We work with businesses of all sizes, from startups to enterprise organizations.",
    arText: "نعمل مع الشركات بجميع أحجامها، من الشركات الناشئة إلى المؤسسات الكبيرة.",
    category: "faq",
  },
  {
    sender: "elyassi",
    enText: "Yes, we provide ongoing support and maintenance after project delivery.",
    arText: "نعم، نوفر الدعم والصيانة المستمرة بعد تسليم المشروع.",
    category: "faq",
  },
  
  // Pricing
  {
    sender: "elyassi",
    enText: "Our pricing is flexible and customized based on your specific requirements. Let's discuss your needs!",
    arText: "أسعارنا مرنة ومخصصة بناءً على متطلباتك المحددة. لنناقش احتياجاتك!",
    category: "pricing",
  },
  
  // Contact
  {
    sender: "elyassi",
    enText: "You can reach us via WhatsApp, email, or schedule a consultation call. What works best for you?",
    arText: "يمكنك التواصل معنا عبر واتساب أو البريد الإلكتروني أو جدولة مكالمة استشارية. ما الأنسب لك؟",
    category: "contact",
  },
  {
    sender: "elyassi",
    enText: "Thank you for your message! Our team will get back to you within 24 hours.",
    arText: "شكراً لرسالتك! سيتواصل فريقنا معك خلال 24 ساعة.",
    category: "contact",
  },
];

export async function seedDatabase() {
  try {
    console.log('Starting database seeding...');
    
    // Check if messages already exist
    const existingMessages = await storage.getAllMessages();
    
    if (existingMessages.length > 0) {
      console.log(`Database already has ${existingMessages.length} messages. Skipping seed.`);
      return;
    }
    
    // Insert default messages
    for (const message of defaultMessages) {
      await storage.createMessage(message);
    }
    
    console.log(`Successfully seeded ${defaultMessages.length} messages!`);
  } catch (error) {
    console.error('Error seeding database:', error);
    throw error;
  }
}

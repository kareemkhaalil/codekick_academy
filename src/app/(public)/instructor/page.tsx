import Link from "next/link";
import { MonitorPlay, Trophy, Globe, ChevronRight } from "lucide-react";

export default function InstructorLandingPage() {
    return (
        <div className="flex flex-col min-h-screen bg-white">
            {/* Hero */}
            <section className="relative bg-[#f7f9fa] py-20 px-6">
                <div className="container mx-auto grid md:grid-cols-2 gap-12 items-center max-w-7xl">
                    <div className="order-2 md:order-1 flex justify-center">
                        <img
                            src="https://s.udemycdn.com/teaching/billboard-desktop-v4.jpg"
                            alt="Teach on LMS"
                            className="w-full max-w-md object-cover rounded-xl shadow-lg"
                        />
                    </div>
                    <div className="order-1 md:order-2 space-y-6">
                        <h1 className="text-4xl md:text-5xl font-extrabold font-serif text-gray-900 leading-tight">
                            Come teach with us
                        </h1>
                        <p className="text-xl text-gray-600">
                            Become an instructor and change lives — including your own
                        </p>
                        <button className="bg-gray-900 text-white px-8 py-4 font-bold hover:bg-gray-800 transition-colors" style={{ backgroundColor: "var(--primary)" }}>
                            Get started
                        </button>
                    </div>
                </div>
            </section>

            {/* Reasons to teach */}
            <section className="py-24 container mx-auto px-6 max-w-7xl text-center">
                <h2 className="text-3xl font-bold font-serif mb-16">So many reasons to start</h2>
                <div className="grid md:grid-cols-3 gap-12">
                    <div className="flex flex-col items-center space-y-4">
                        <MonitorPlay className="w-16 h-16 text-gray-800 mb-2" />
                        <h3 className="text-xl font-bold">Teach your way</h3>
                        <p className="text-gray-600 px-4">Publish the course you want, in the way you want, and always have control of your own content.</p>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                        <Trophy className="w-16 h-16 text-gray-800 mb-2" />
                        <h3 className="text-xl font-bold">Inspire learners</h3>
                        <p className="text-gray-600 px-4">Teach what you know and help learners explore their interests, gain new skills, and advance their careers.</p>
                    </div>

                    <div className="flex flex-col items-center space-y-4">
                        <Globe className="w-16 h-16 text-gray-800 mb-2" />
                        <h3 className="text-xl font-bold">Get rewarded</h3>
                        <p className="text-gray-600 px-4">Expand your professional network, build your expertise, and earn money on each paid enrollment.</p>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="bg-[#a435f0] text-white py-16" style={{ backgroundColor: "var(--primary)" }}>
                <div className="container mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center max-w-7xl">
                    <div>
                        <h3 className="text-4xl font-bold mb-2">73M</h3>
                        <p className="font-medium">Students</p>
                    </div>
                    <div>
                        <h3 className="text-4xl font-bold mb-2">75+</h3>
                        <p className="font-medium">Languages</p>
                    </div>
                    <div>
                        <h3 className="text-4xl font-bold mb-2">1B</h3>
                        <p className="font-medium">Enrollments</p>
                    </div>
                    <div>
                        <h3 className="text-4xl font-bold mb-2">180+</h3>
                        <p className="font-medium">Countries</p>
                    </div>
                </div>
            </section>

            {/* Call to action */}
            <section className="py-24 bg-gray-50 text-center">
                <h2 className="text-4xl font-bold font-serif mb-6">Become an instructor today</h2>
                <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">Join one of the world&apos;s largest online learning marketplaces.</p>
                <button className="bg-gray-900 text-white px-8 py-4 font-bold hover:bg-gray-800 transition-colors">
                    Get started
                </button>
            </section>
        </div>
    );
}

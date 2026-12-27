import 'package:flutter/material.dart';

void main() {
  runApp(const MiamiBossApp());
}

class MiamiBossApp extends StatelessWidget {
  const MiamiBossApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      title: 'Miami Boss',
      theme: ThemeData.dark(useMaterial3: true).copyWith(
        scaffoldBackgroundColor: const Color(0xFF0A0C10),
        colorScheme: const ColorScheme.dark(
          primary: Color(0xFFFACC15),
          secondary: Color(0xFF38BDF8),
        ),
      ),
      home: const GameHomeScreen(),
    );
  }
}

class GameHomeScreen extends StatefulWidget {
  const GameHomeScreen({super.key});

  @override
  State<GameHomeScreen> createState() => _GameHomeScreenState();
}

class _GameHomeScreenState extends State<GameHomeScreen> {
  int cash = 1450200;
  int gems = 340;
  int bossLevel = 12;
  double health = 0.85;
  double armor = 0.65;
  int missionStep = 0;
  bool inVehicle = false;
  int crewCount = 1;

  final List<String> missions = [
    'Drive to the Penthouse Villa',
    'Collect VIP Briefcase at Marina',
    'Escape Rival Crew Chase',
    'Deliver Cash to Rooftop Vault',
  ];

  void _completeAction() {
    setState(() {
      cash += 25000 + (bossLevel * 2000);
      gems += 5;
      missionStep = (missionStep + 1) % missions.length;
      if (missionStep == 0) bossLevel++;
      health = (health - 0.05).clamp(0.2, 1.0);
    });
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        backgroundColor: const Color(0xFF1E293B),
        content: Text(
          'Mission updated! +\$${25000 + (bossLevel * 2000)} & +5 Gems',
          style: const TextStyle(color: Color(0xFFFACC15)),
        ),
        duration: const Duration(seconds: 1),
      ),
    );
  }

  void _callCrew() {
    setState(() {
      if (cash >= 10000) {
        cash -= 10000;
        crewCount++;
        armor = 1.0;
        health = 1.0;
      }
    });
  }

  void _openShop() {
    showModalBottomSheet(
      context: context,
      backgroundColor: const Color(0xFF111622),
      builder: (_) => Padding(
        padding: const EdgeInsets.all(20),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            const Text(
              'BOSS UPGRADE SHOP',
              style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Color(0xFFFACC15)),
              textAlign: TextAlign.center,
            ),
            const SizedBox(height: 16),
            _shopTile('Armor Refill', 'Restore 100% shield', '\$15,000', () {
              if (cash >= 15000) {
                setState(() {
                  cash -= 15000;
                  armor = 1.0;
                });
                Navigator.pop(context);
              }
            }),
            _shopTile('Level Up Boss', '+1 Boss Level & Health', '20 Gems', () {
              if (gems >= 20) {
                setState(() {
                  gems -= 20;
                  bossLevel++;
                  health = 1.0;
                });
                Navigator.pop(context);
              }
            }),
          ],
        ),
      ),
    );
  }

  Widget _shopTile(String title, String sub, String cost, VoidCallback onTap) {
    return Card(
      color: const Color(0xFF1E293B),
      child: ListTile(
        title: Text(title, style: const TextStyle(fontWeight: FontWeight.bold)),
        subtitle: Text(sub),
        trailing: ElevatedButton(
          onPressed: onTap,
          style: ElevatedButton.styleFrom(
            backgroundColor: const Color(0xFFFACC15),
            foregroundColor: Colors.black,
          ),
          child: Text(cost),
        ),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(16),
          child: Column(
            children: [
              // Top HUD
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text('LVL $bossLevel BOSS', style: const TextStyle(color: Color(0xFFFACC15), fontWeight: FontWeight.bold)),
                      const SizedBox(height: 6),
                      _bar(health, Colors.greenAccent, 'HP'),
                      const SizedBox(height: 4),
                      _bar(armor, Colors.lightBlueAccent, 'SHD'),
                    ],
                  ),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text('\$$cash', style: const TextStyle(fontSize: 18, fontWeight: FontWeight.bold, color: Colors.greenAccent)),
                      Text('Gems: $gems | Crew: $crewCount', style: const TextStyle(color: Color(0xFFFACC15))),
                    ],
                  ),
                ],
              ),
              const SizedBox(height: 20),

              // Mission Banner
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(14),
                decoration: BoxDecoration(
                  color: const Color(0xFF1E293B),
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(color: const Color(0xFFFACC15), width: 1.2),
                ),
                child: Column(
                  children: [
                    const Text('MISSION', style: TextStyle(fontSize: 12, color: Color(0xFFFACC15), letterSpacing: 1.5)),
                    const SizedBox(height: 4),
                    Text(
                      missions[missionStep],
                      style: const TextStyle(fontSize: 16, fontWeight: FontWeight.bold),
                      textAlign: TextAlign.center,
                    ),
                  ],
                ),
              ),

              const Spacer(),

              // Main Action Area
              Icon(
                inVehicle ? Icons.directions_car_filled : Icons.pets,
                size: 110,
                color: inVehicle ? Colors.redAccent : const Color(0xFFFACC15),
              ),
              const SizedBox(height: 12),
              Text(
                inVehicle ? 'DRIVING RED CONVERTIBLE' : 'CAT BOSS ON FOOT',
                style: const TextStyle(fontSize: 14, color: Colors.white70, letterSpacing: 1.2),
              ),
              const SizedBox(height: 24),

              SizedBox(
                width: double.infinity,
                height: 52,
                child: ElevatedButton.icon(
                  onPressed: _completeAction,
                  icon: const Icon(Icons.play_arrow),
                  label: const Text('COMPLETE MISSION', style: TextStyle(fontWeight: FontWeight.bold)),
                  style: ElevatedButton.styleFrom(
                    backgroundColor: const Color(0xFFFACC15),
                    foregroundColor: Colors.black,
                  ),
                ),
              ),

              const Spacer(),

              // Bottom Controls
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceEvenly,
                children: [
                  _ctrlBtn(inVehicle ? Icons.directions_walk : Icons.directions_car, inVehicle ? 'Exit Car' : 'Enter Car', () {
                    setState(() => inVehicle = !inVehicle);
                  }),
                  _ctrlBtn(Icons.groups, 'Call Crew', _callCrew),
                  _ctrlBtn(Icons.store, 'Shop', _openShop),
                ],
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _bar(double value, Color color, String label) {
    return Row(
      children: [
        SizedBox(width: 30, child: Text(label, style: const TextStyle(fontSize: 10, color: Colors.white70))),
        SizedBox(
          width: 110,
          child: ClipRRect(
            borderRadius: BorderRadius.circular(6),
            child: LinearProgressIndicator(value: value, minHeight: 8, color: color, backgroundColor: Colors.white12),
          ),
        ),
      ],
    );
  }

  Widget _ctrlBtn(IconData icon, String label, VoidCallback onTap) {
    return ElevatedButton.icon(
      onPressed: onTap,
      icon: Icon(icon, size: 18),
      label: Text(label, style: const TextStyle(fontSize: 12)),
      style: ElevatedButton.styleFrom(
        backgroundColor: const Color(0xFF1E293B),
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 10),
      ),
    );
  }
}

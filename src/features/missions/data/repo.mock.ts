import { MissionRepository } from './repo.interface';
import { Mission, MissionFilter } from '../types';

export class MockMissionRepository implements MissionRepository {
  private mockData: Mission[] = [
    {
      id: '1',
      title: 'ADOPT-A-BLOCK',
      description: 'Build relationships and serve under-resourced communities through consistent outreach. Engage in activities like neighborhood beautification, distributing essential resources and spreading kindness.',
      image: '/images/372b9e55-975a-43da-8061-5b6591f3bfed.png'
    },
    {
      id: '2',
      title: 'STREET OUTREACH',
      description: 'Serve some of Kansas City\'s most vulnerable populations by delivering food, supplies and hope to those living on the streets. Help connect individuals with the resources and support they need.',
      image: '/images/064fb1d1-794b-4719-90c9-3f8ade60468f.png'
    },
    {
      id: '3',
      title: 'KIDZ JAM',
      description: 'Partner with Adopt-A-Block to bring joy and hope to children in under-resourced neighborhoods through games, sports and creative activities. Make a difference in their lives through positive engagement.',
      image: '/images/c64db1dd-f8f4-4f49-a601-afabbedd1056.png'
    },
    {
      id: '4',
      title: 'MOBILE FOOD DISTRIBUTION',
      description: 'Provide essential groceries to low-income families across multiple distribution sites. Make sure no family in our community goes hungry by being a part of this critical outreach.',
      image: '/images/6638b9db-64c6-40fe-a218-e53db3c3b910.png'
    },
    {
      id: '5',
      title: 'FOOD PANTRY',
      description: 'Support our on-site Food Pantry by helping keep our shelves stocked with fresh groceries and essential supplies. Distribute these resources to individuals and families in need, making a tangible difference in their lives.',
      image: '/images/75b19287-33c3-4578-9017-5f12ae1cd947.png'
    },
    {
      id: '6',
      title: 'CLOTHING PANTRY',
      description: 'Help organize and distribute clothing to those in need through our Clothing Pantry. Your efforts help restore dignity and provide essential items for daily living.',
      image: '/images/516b292e-984b-4662-8e72-8961ba88594a.png'
    }
  ];

  async list(filter?: MissionFilter): Promise<Mission[]> {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));

    let filteredData = [...this.mockData];

    if (filter?.title) {
      filteredData = filteredData.filter(mission =>
        mission.title.toLowerCase().includes(filter.title!.toLowerCase())
      );
    }

    return filteredData;
  }

  async get(id: string): Promise<Mission | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.mockData.find(mission => mission.id === id) || null;
  }
}
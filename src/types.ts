export type Person = {
  id?: string;
  ownerId: string;
  fullName: string;
  email?: string;
  phone?: string;
  rank?: string;
  club?: string;
  task?: string;
  contribution?: number;
  parentId?: string;
  createdAt: string;
};

export type Profile = {
  id?: string;
  uid: string;
  displayName: string;
  email: string;
  phone: string;
  createdAt: string;
};

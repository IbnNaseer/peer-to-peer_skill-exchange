import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-public-profile',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './public-profile.html',
  styleUrl: './public-profile.scss'
})
export class PublicProfile {}